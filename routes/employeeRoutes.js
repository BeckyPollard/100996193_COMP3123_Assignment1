// https://priteshs-organization.gitbook.io/assignment-1#employee-apis
// https://priteshs-organization.gitbook.io/comp-3123-assignment-ii-frontend-12/assignment/part-i-backend-assignment-1-updated

const express = require('express');
const {check, query, validationResult} = require('express-validator'); // https://express-validator.github.io/docs/
const Employee = require('../models/EmployeeModel');
const {authenticate} = require('../middleware/authenticate');
const logger = require('../config/logger');
const fs = require('fs');
const path = require('path');
const {handleProfileUpload} = require('../middleware/upload');

const router = express.Router(); //https://expressjs.com/en/5x/api/router/

const deleteImageFile = (imagePath) => {
  if(!imagePath) return;
  const filename = path.basename(imagePath);
  const fullPath = path.join(__dirname, '..', 'uploads', filename);
  fs.unlink(fullPath, (err) => {
    if(err && err.code !== 'ENOENT') {
      logger.warn(`Failed to delete file ${filename}: ${err.message}`);
    }
  });
};

const validateEmployee = [
  // https://express-validator.github.io/docs/api/check/
  check('first_name', 'First name required').notEmpty().trim(),
  check('last_name', 'Last name required').notEmpty().trim(),
  check('email', 'Please enter valid email address').isEmail().normalizeEmail(),
  check('position', 'Position required').notEmpty().trim(),
  check('salary', 'Salary must be positive number').isFloat({min: 0}),
  check('department', 'Department required').notEmpty().trim()
];

const validateSearch = [
  query('department').optional().trim().isLength({max: 100}),
  query('position').optional().trim().isLength({max: 100}),
  query('q').optional().trim().isLength({max: 100})
];

// GET /api/v1/emp/employees
router.get('/employees', authenticate, async (req, res, next) => {
  try {
    const employees = await Employee.find({user: req.user.id});

    res.status(200).json(employees);
  } catch(error) {
    next(error);
  }
});

// POST /api/v1/emp/employees
router.post('/employees', authenticate, handleProfileUpload, validateEmployee, async (req, res, next) => {
  const errors = validationResult(req);
  if(!errors.isEmpty()) {
    if(req.file) deleteImageFile(req.file.filename);
    logger.warn('Validation fail for employee create.');
    return res.status(400).json({errors: errors.array()});
  }

  const {email} = req.body;

  try {
    const employeeExists = await Employee.findOne({email: email.toLowerCase().trim(), user: req.user.id});

    if(employeeExists) {
      if(req.file) deleteImageFile(req.file.filename);
      logger.warn(`Creation failed because employee already exists for ${email}`);
      return res.status(409).json({
        status: false,
        message: 'Employee already exists with that email'
      });
    }

    const employeeData = {...req.body, user: req.user.id};
    if(req.file) {
      employeeData.profile_picture = `/uploads/${req.file.filename}`;
    }

    const employee = new Employee(employeeData);
    await employee.save();

    logger.info(`Employee ${employee._id} created by user ${req.user.id}`);
    res.status(201).json({message: 'Employee created.', employee_id: employee._id});
  } catch(error) {
    if(req.file) deleteImageFile(req.file.filename); // <-- Add cleanup here
    next(error);
  }
});

// GET /api/v1/emp/employees/search
router.get('/employees/search', authenticate, validateSearch, async (req, res, next) => {
  const errors = validationResult(req);
  if(!errors.isEmpty()) {
    logger.warn(`Validation fail for employee search by user ${req.user.id}`);
    return res.status(400).json({errors: errors.array()});
  }

  try {
    const {department, position, q} = req.query;
    const filter = {user: req.user.id};
    const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    if(department) {
      filter.department = {$regex: `\\b${escapeRegex(department)}\\b`, $options: 'i'};
    }

    if(position) {
      filter.position = {$regex: `\\b${escapeRegex(position)}\\b`, $options: 'i'};
    }


    if(q) {
      const safeQ = escapeRegex(q);
      filter.$or = [
        {first_name: {$regex: safeQ, $options: 'i'}},
        {last_name: {$regex: safeQ, $options: 'i'}},
        {email: {$regex: safeQ, $options: 'i'}},
        {department: {$regex: safeQ, $options: 'i'}},
        {position: {$regex: safeQ, $options: 'i'}}
      ];
    }

    const employees = await Employee.find(filter);

    logger.info(`User ${req.user.id} searched employees, (${employees.length} found)`);
    res.status(200).json(employees);
  } catch(error) {
    next(error);
  }
});


// GET /api/v1/emp/employees/:eid
router.get('/employees/:eid', authenticate, async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.eid);

    if(!employee) {
      logger.warn(`Employee ${req.params.eid} does not exist.`);
      return res.status(404).json({error: 'Employee record not found.'});
    }

    if(employee.user.toString() !== req.user.id) {
      logger.warn(`User ${req.user.id} denied access to employee ${req.params.eid}`);
      return res.status(403).json({error: "Access denied you don't own this employee data or this employee because they're their own person."});
      // hello professor, how are you? i'm feeling very silly tonight
    }

    res.status(200).json(employee);
  } catch(error) {
    next(error);
  }
});

// PUT /api/v1/emp/employees/:eid
router.put('/employees/:eid', authenticate, handleProfileUpload, validateEmployee, async (req, res, next) => {
  const errors = validationResult(req);
  if(!errors.isEmpty()) {
    if(req.file) deleteImageFile(req.file.filename);
    return res.status(400).json({errors: errors.array()});
  }

  try {
    const employeeCheck = await Employee.findById(req.params.eid);
    if(!employeeCheck) {
      if(req.file) deleteImageFile(req.file.filename);
      return res.status(404).json({error: 'Employee record not found.'});
    }

    if(employeeCheck.user.toString() !== req.user.id) {
      if(req.file) deleteImageFile(req.file.filename);
      logger.warn(`User ${req.user.id} denied to edit employee ${req.params.eid}`);
      return res.status(403).json({error: "Access denied because you don't own this employee data."});
    }

    const updateData = {...req.body};
    delete updateData.user;

    if(req.file) {
      if(employeeCheck.profile_picture) { // remove the old img if replacing
        deleteImageFile(employeeCheck.profile_picture);
      }
      updateData.profile_picture = `/uploads/${req.file.filename}`;
    }

    const employee = await Employee.findByIdAndUpdate(
      req.params.eid,
      updateData,
      {new: true, runValidators: true}
    );

    logger.info(`Employee ${employee._id} updated by user ${req.user.id}`);
    res.status(200).json({message: 'Employee details updated.', employee});
  } catch(error) {
    if(req.file) deleteImageFile(req.file.filename);
    next(error);
  }
});

// DELETE /api/v1/emp/employees?eid=xxx
router.delete('/employees', authenticate, async (req, res, next) => {
  const employeeId = req.query.eid;

  if(!employeeId) {
    return res.status(400).json({error: 'Employee ID required'});
  }

  try {
    const employeeCheck = await Employee.findById(employeeId);
    if(!employeeCheck) {
      return res.status(404).json({error: 'Employee not found.'});
    }

    if(employeeCheck.user.toString() !== req.user.id) {
      logger.warn(`User ${req.user.id} denied to delete employee ${employeeId}`);
      return res.status(403).json({error: "Access denied because you don't own this employee data."});
    }

    if(employeeCheck.profile_picture) {
      deleteImageFile(employeeCheck.profile_picture);
    }

    await Employee.findByIdAndDelete(employeeId);
    logger.info(`Employee ${employeeId} deleted by user ${req.user.id}`);

    res.status(204).send();
  } catch(error) {
    next(error);
  }
});

module.exports = router;
