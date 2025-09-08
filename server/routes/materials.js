const express = require('express');
const router = express.Router();
const MaterialModel = require('../models/Materials');

router.get('/getMaterial/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const material = await MaterialModel.findById(id);

    if (!material) {
      return res.status(404).json({ error: 'Material not found' });
    }

    res.json(material);
  } catch (error) {
    console.error('Error fetching material:', error);
    res.status(500).json({ error: 'Failed to fetch material' });
  }
});

router.get('/getMaterials', (req, res) => {
  MaterialModel.find()
    .then(materials => res.json(materials))
    .catch(err => res.json(err));
});

router.post("/createMaterial", (req, res) => {
  MaterialModel.create(req.body)
    .then(() => {
      res.status(201).json({'message': 'Material saved successfully' });
      console.log('created');
    })
    .catch(err => {
      console.error('Error saving material:', err);
      res.status(500).json({ error: 'Failed to save material' });
    });
});

router.put('/updateMaterial/:id', (req, res) => {
  const id = req.params.id;
  MaterialModel.findByIdAndUpdate({_id: id},{
    name: req.body.name, 
    description: req.body.description,
    quantity: req.body.quantity,
  })
  .then(() => res.json({'message': 'Material Updated successfully'}))
  .catch(err => res.json(err));
});

router.delete('/deleteMaterial/:id', (req, res) => {
  const id = req.params.id;
  MaterialModel.findByIdAndDelete({_id: id})
    .then(() => res.json({'message': 'Delete successful'}))
    .catch(err => res.json(err));
});

router.get('/get-materials', async (req, res) => {
  try {
    const { pageQuery, limitQuery, searchTerm } = req.query;
    const page = parseInt(pageQuery, 10) || 1;
    const limit = parseInt(limitQuery, 10) || 10;
    const offset = (page - 1) * limit;

    const filter = {
      name: { $regex: new RegExp(searchTerm, 'i') },
    };

    const materials = await MaterialModel.find(filter)
      .skip(offset)
      .limit(limit)
      .exec();

    const total = await MaterialModel.countDocuments(filter);

    res.json({
      data: materials,
      total,
      page,
      limit,
    });
  } catch (error) {
    console.error('Failed to fetch materials:', error);
    res.status(500).json({ error: 'Failed to fetch materials' });
  }
});

module.exports = router;
