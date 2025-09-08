const express = require('express');
const router = express.Router();
const ParameterModel = require('../models/Parameters');

router.get('/getParameter/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const parameter = await ParameterModel.findById(id);

    if (!parameter) {
      return res.status(404).json({ error: 'Parameter not found' });
    }

    res.json(parameter);
  } catch (error) {
    console.error('Error fetching parameter:', error);
    res.status(500).json({ error: 'Failed to fetch parameter' });
  }
});

router.get('/getParameters', (req, res) => {
  ParameterModel.find()
    .then(parameters => res.json(parameters))
    .catch(err => res.json(err));
});

router.post("/createParameter", (req, res) => {
  ParameterModel.create(req.body)
    .then(() => {
      res.status(201).json({'message': 'Parameter saved successfully' });
      console.log('created');
    })
    .catch(err => {
      console.error('Error saving parameter:', err);
      res.status(500).json({ error: 'Failed to save parameter' });
    });
});

router.put('/updateParameter/:id', (req, res) => {
  const id = req.params.id;
  ParameterModel.findByIdAndUpdate({_id: id},{
    parameter_name: req.body.parameter_name, 
    parameter_value: req.body.value,
  })
  .then(() => res.json({'message': 'Parameter Updated successfully'}))
  .catch(err => res.json(err));
});

router.delete('/deleteParameter/:id', (req, res) => {
  const id = req.params.id;
  ParameterModel.findByIdAndDelete({_id: id})
    .then(() => res.json({'message': 'Delete successful'}))
    .catch(err => res.json(err));
});

router.get('/get-parameters', async (req, res) => {
  try {
    const { pageQuery, limitQuery, searchTerm } = req.query;
    const page = parseInt(pageQuery, 10) || 1;
    const limit = parseInt(limitQuery, 10) || 10;
    const offset = (page - 1) * limit;

    const filter = {
      parameter_name: { $regex: new RegExp(searchTerm, 'i') },
    };

    const parameters = await ParameterModel.find(filter)
      .skip(offset)
      .limit(limit)
      .exec();

    const total = await ParameterModel.countDocuments(filter);

    res.json({
      data: parameters,
      total,
      page,
      limit,
    });
  } catch (error) {
    console.error('Failed to fetch parameters:', error);
    res.status(500).json({ error: 'Failed to fetch parameters' });
  }
});

module.exports = router;
