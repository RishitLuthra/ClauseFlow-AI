const mongoose = require('mongoose');

const uri =
  'mongodb+srv://rishit_db:Clauseflow123@cluster0.3zw95ir.mongodb.net/clauseflow?retryWrites=true&w=majority&appName=Cluster0';

console.log('Testing connection...');

mongoose
  .connect(uri)
  .then(() => {
    console.log('✅ MongoDB connected successfully!');
    process.exit(0);
  })
  .catch((e) => {
    console.log('❌ Failed:', e.message);
    process.exit(1);
  });