const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '..', 'config.env') });
const Course = require('../models/course.model');
const sampleCourses = [
  { title: 'Introduction to Python Programming', category: 'Programming', description: 'Learn Python fundamentals, variables, conditions, loops, functions, and beginner projects.', instructor: 'CourseConnect Faculty', duration: 24, price: 0, capacity: 500 },
  { title: 'Web Development with HTML, CSS and JavaScript', category: 'Web Development', description: 'Build responsive websites and learn the core technologies used on the modern web.', instructor: 'Web Learning Team', duration: 30, price: 0, capacity: 500 },
  { title: 'Data Structures and Algorithms', category: 'Computer Science', description: 'Understand arrays, linked lists, stacks, queues, trees, sorting, and problem-solving techniques.', instructor: 'Computer Science Faculty', duration: 36, price: 0, capacity: 500 },
  { title: 'Database Management Systems', category: 'Computer Science', description: 'Study relational databases, SQL concepts, normalization, transactions, and database design.', instructor: 'Database Faculty', duration: 20, price: 0, capacity: 500 },
  { title: 'Introduction to Machine Learning', category: 'Artificial Intelligence', description: 'Explore supervised learning, unsupervised learning, model evaluation, and practical ML workflows.', instructor: 'AI Learning Team', duration: 32, price: 0, capacity: 500 },
  { title: 'Full-Stack Web Development', category: 'Web Development', description: 'Build and deploy a complete web application with modern frontend and backend tools.', instructor: 'Web Learning Team', duration: 40, price: 1499, capacity: 60 },
  { title: 'Data Analytics with Python', category: 'Data Science', description: 'Practice data cleaning, visualization, and analysis with hands-on Python projects.', instructor: 'Analytics Faculty', duration: 28, price: 999, capacity: 80 },
  { title: 'UI/UX Design Foundations', category: 'Design', description: 'Learn user research, wireframing, prototyping, and essential interface design principles.', instructor: 'Design Studio Faculty', duration: 16, price: 799, capacity: 50 },
  { title: 'Cloud Computing Fundamentals', category: 'Cloud Computing', description: 'Learn cloud service models, virtualization, deployment basics, and cloud security concepts.', instructor: 'Cloud Faculty', duration: 18, price: 0, capacity: 500 },
  { title: 'Cyber Security Essentials', category: 'Cyber Security', description: 'Understand security principles, common threats, safe practices, and introductory network security.', instructor: 'Security Learning Team', duration: 22, price: 0, capacity: 500 },
  { title: 'Communication Skills for Career Growth', category: 'Professional Skills', description: 'Practice professional communication, presentations, teamwork, and interview preparation.', instructor: 'Career Skills Faculty', duration: 12, price: 0, capacity: 500 }
];
(async () => {
  if (!process.env.MONGO_URI && !process.env.MONGODB_URI && !process.env.mongourl) throw new Error('Set MONGO_URI in backend/config.env first.');
  await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI || process.env.mongourl);
  let added = 0;
  for (const item of sampleCourses) {
    const exists = await Course.findOne({ title: item.title });
    if (!exists) { await Course.create(item); added++; }
  }
  console.log(`Course seed complete. Added ${added} new courses; existing courses were kept.`);
  await mongoose.disconnect();
})().catch(async error => { console.error('Course seeding failed:', error.message); await mongoose.disconnect(); process.exit(1); });
