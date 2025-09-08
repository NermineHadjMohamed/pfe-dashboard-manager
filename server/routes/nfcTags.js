const express = require('express');
const router = express.Router();
const NfcTagModel = require('../models/NfcTags');

router.get('/getNfcTag/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const nfcTag  = await NfcTagModel.findById(id);

    if (!nfcTag) {
      return res.status(404).json({ error: 'Nfc Tag not found' });
    }

    res.json(nfcTag);
  } catch (error) {
    console.error('Error fetching nfc tag:', error);
    res.status(500).json({ error: 'Failed to fetch nfc tag' });
  }
});

router.get('/getNfcTags', (req, res) => {
  NfcTagModel.find()
    .then(nfcTags => res.json(nfcTags))
    .catch(err => res.json(err));
});

router.post("/createNfcTag", (req, res) => {
  NfcTagModel.create(req.body)
    .then(() => {
      res.status(201).json({'message': 'Nfc Tag saved successfully' });
      console.log('created');
    })
    .catch(err => {
      console.error('Error saving nfc tag:', err);
      res.status(500).json({ error: 'Failed to save nfc tag' });
    });
});

router.put('/updateNfcTag/:id', (req, res) => {
  const id = req.params.id;
  NfcTagModel.findByIdAndUpdate({_id: id},{
    tag_id: req.body.tag_id, 
    state: req.body.state,
  })
  .then(() => res.json({'message': 'Nfc tag Updated successfully'}))
  .catch(err => res.json(err));
});

router.delete('/deleteNfcTag/:id', (req, res) => {
  const id = req.params.id;
  NfcTagModel.findByIdAndDelete({_id: id})
    .then(() => res.json({'message': 'Delete successful'}))
    .catch(err => res.json(err));
});

router.get('/get-nfctages', async (req, res) => {
  try {
    const { pageQuery, limitQuery, searchTerm } = req.query;
    const page = parseInt(pageQuery, 10) || 1;
    const limit = parseInt(limitQuery, 10) || 10;
    const offset = (page - 1) * limit;

    const filter = {
      tag_id: { $regex: new RegExp(searchTerm, 'i') },
    };

    const nfcTags = await NfcTagModel.find(filter)
      .skip(offset)
      .limit(limit)
      .exec();

    const total = await NfcTagModel.countDocuments(filter);

    res.json({
      data: nfcTags,
      total,
      page,
      limit,
    });
  } catch (error) {
    console.error('Failed to fetch nfc tags:', error);
    res.status(500).json({ error: 'Failed to fetch nfc tags' });
  }
});


router.post('/assignNfcTag', async (req, res) => {
  const { tagId, productId, orderId } = req.body;

  const order = await Order.findById(orderId);
  const product = order.products.id(productId); 
  if (!product) return res.status(404).json({ message: 'Product not found' });

  product.nfcTag = tagId;
  await order.save();

  res.json({ message: 'NFC tag assigned', product });
});

router.post('/scanNfcTag', async (req, res) => {
  const { tagId } = req.body;

  const order = await Order.findOne({ 'products.nfcTag': tagId });

  if (!order) return res.status(404).json({ message: 'NFC tag not associated with any product' });

  const product = order.products.find(product => product.nfcTag === tagId);

  product.isFinished = true;

  const nextProduct = order.products.find(p => !p.isFinished);

  if (nextProduct) {
    nextProduct.nfcTag = tagId;
  }

  await order.save();

  res.json({ message: nextProduct ? 'Tag reassigned to next product' : 'All products completed', nextProduct });
});


router.get('/getAvailableNfcTags', async (req, res) => {
  try {
      const tags = await NfcTagModel.find({ state: 'inactive' }); 
      res.json(tags);
  } catch (error) {
      console.error('Error fetching NFC tags:', error);
      res.status(500).json({ message: 'Error fetching NFC tags' });
  }
});

router.put('/setNfcTagsActive', async (req, res) => {
  const { nfcTagIds } = req.body; 

  try {
    console.log('Received NFC Tag IDs:', nfcTagIds);

    const updateResult = await NfcTagModel.updateMany(
      { _id: { $in: nfcTagIds } }, 
      { $set: { state: 'active' } },  
      { multi: true }  
    );

    console.log('Update result:', updateResult);

    if (updateResult.nModified === 0) {
      return res.status(404).json({ message: 'No NFC tags were updated, check if they exist or are already active.' });
    }

    res.json({ message: 'NFC tags updated to active', updatedCount: updateResult.nModified });
  } catch (err) {
    console.error('Error updating NFC tags:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});




  


module.exports = router;
