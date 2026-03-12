const express = require('express');
const mongoose = require('mongoose');
const Task = require('./models/Task');

const app = express();

app.use(express.json()); 

mongoose.connect('mongodb+srv://ilgizAdmin:ilgiz12345@cluster0.5qfkhvq.mongodb.net/task-manager?appName=Cluster0')
  .then(() => console.log(' Подключено к MongoDB'))
  .catch(err => console.error(' Ошибка подключения к БД:', err));

app.get('/tasks/stats', async (req, res) => {
  try {
    const stats = await Task.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);
    const result = stats.reduce((acc, curr) => {
      acc[curr._id] = curr.count;
      return acc;
    }, {});
    res.send(result);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

app.post('/tasks', async (req, res) => {
  try {
    const task = new Task(req.body);
    await task.save();
    res.status(201).send(task); 
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});


app.get('/tasks', async (req, res) => {
    try {
        
        const filter = {};
        
        
        if (req.query.status) {
            filter.status = req.query.status;
        }

        
        const tasks = await Task.find(filter);
        res.send(tasks);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});

app.get('/tasks/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).send({ message: 'Задача не найдена' });
    res.send(task);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

app.patch('/tasks/:id', async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, { 
      new: true, 
      runValidators: true 
    });
    if (!task) return res.status(404).send({ message: 'Задача не найдена' });
    res.send(task);
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});

app.delete('/tasks/:id', async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).send({ message: 'Задача не найдена' });
    res.send({ message: 'Задача успешно удалена' });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(` Сервер запущен на http://localhost:${PORT}`);
});