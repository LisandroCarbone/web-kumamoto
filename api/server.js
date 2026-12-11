import express from 'express';
import cors from 'cors';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

const dataPath = path.join(__dirname, '../public/data/motos.json');

// Get all motos
app.get('/api/motos', async (req, res) => {
  try {
    const data = await fs.readFile(dataPath, 'utf8');
    res.json(JSON.parse(data));
  } catch (error) {
    res.status(500).json({ error: 'Error reading data' });
  }
});

// Update moto stock
app.patch('/api/motos/:id/stock', async (req, res) => {
  try {
    const { id } = req.params;
    const data = await fs.readFile(dataPath, 'utf8');
    const motos = JSON.parse(data);
    
    const index = motos.findIndex(m => m.id === id);
    if (index === -1) return res.status(404).json({ error: 'Moto no encontrada' });
    
    motos[index].stock = !motos[index].stock;
    
    await fs.writeFile(dataPath, JSON.stringify(motos, null, 2));
    res.json(motos[index]);
  } catch (error) {
    res.status(500).json({ error: 'Error updating data' });
  }
});

// Update moto price
app.patch('/api/motos/:id/precio', async (req, res) => {
  try {
    const { id } = req.params;
    const { precio } = req.body;
    
    if (!precio || isNaN(Number(precio))) return res.status(400).json({ error: 'Precio inválido' });

    const data = await fs.readFile(dataPath, 'utf8');
    const motos = JSON.parse(data);
    
    const index = motos.findIndex(m => m.id === id);
    if (index === -1) return res.status(404).json({ error: 'Moto no encontrada' });
    
    motos[index].precio = Number(precio);
    
    await fs.writeFile(dataPath, JSON.stringify(motos, null, 2));
    res.json(motos[index]);
  } catch (error) {
    res.status(500).json({ error: 'Error updating data' });
  }
});

// Delete moto
app.delete('/api/motos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const data = await fs.readFile(dataPath, 'utf8');
    let motos = JSON.parse(data);
    
    motos = motos.filter(m => m.id !== id);
    
    await fs.writeFile(dataPath, JSON.stringify(motos, null, 2));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Error updating data' });
  }
});

// Create/Update full moto
app.put('/api/motos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const moto = req.body;
    const data = await fs.readFile(dataPath, 'utf8');
    const motos = JSON.parse(data);
    const index = motos.findIndex(m => m.id === id);
    if (index === -1) { motos.push(moto); } else { motos[index] = moto; }
    await fs.writeFile(dataPath, JSON.stringify(motos, null, 2));
    res.json(moto);
  } catch (error) { res.status(500).json({ error: 'Error updating data' }); }
});

// --- BOUTIQUE ENDPOINTS ---
const boutiquePath = path.join(__dirname, '../public/data/indumentaria.json');

app.get('/api/boutique', async (req, res) => {
  try {
    const data = await fs.readFile(boutiquePath, 'utf8');
    res.json(JSON.parse(data));
  } catch (error) { res.status(500).json({ error: 'Error reading data' }); }
});

app.patch('/api/boutique/:id/stock', async (req, res) => {
  try {
    const { id } = req.params;
    const data = await fs.readFile(boutiquePath, 'utf8');
    const items = JSON.parse(data);
    const index = items.findIndex(m => m.id === id);
    if (index === -1) return res.status(404).json({ error: 'Item no encontrado' });
    items[index].stock = !items[index].stock;
    await fs.writeFile(boutiquePath, JSON.stringify(items, null, 2));
    res.json(items[index]);
  } catch (error) { res.status(500).json({ error: 'Error updating data' }); }
});

app.patch('/api/boutique/:id/precio', async (req, res) => {
  try {
    const { id } = req.params;
    const { precio } = req.body;
    if (!precio || isNaN(Number(precio))) return res.status(400).json({ error: 'Precio inválido' });
    const data = await fs.readFile(boutiquePath, 'utf8');
    const items = JSON.parse(data);
    const index = items.findIndex(m => m.id === id);
    if (index === -1) return res.status(404).json({ error: 'Item no encontrado' });
    items[index].precio = Number(precio);
    await fs.writeFile(boutiquePath, JSON.stringify(items, null, 2));
    res.json(items[index]);
  } catch (error) { res.status(500).json({ error: 'Error updating data' }); }
});

app.delete('/api/boutique/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const data = await fs.readFile(boutiquePath, 'utf8');
    let items = JSON.parse(data);
    items = items.filter(m => m.id !== id);
    await fs.writeFile(boutiquePath, JSON.stringify(items, null, 2));
    res.json({ success: true });
  } catch (error) { res.status(500).json({ error: 'Error updating data' }); }
});

app.put('/api/boutique/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const item = req.body;
    const data = await fs.readFile(boutiquePath, 'utf8');
    const items = JSON.parse(data);
    const index = items.findIndex(m => m.id === id);
    if (index === -1) { items.push(item); } else { items[index] = item; }
    await fs.writeFile(boutiquePath, JSON.stringify(items, null, 2));
    res.json(item);
  } catch (error) { res.status(500).json({ error: 'Error updating data' }); }
});

const PORT = 3002;
app.listen(PORT, () => {
  console.log(`API Server running on port ${PORT}`);
});
