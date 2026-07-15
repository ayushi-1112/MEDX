const prisma = require('../config/db');

// GET /api/medicines
const getMedicines = async (req, res) => {
  const { search } = req.query;

  try {
    let whereClause = {};

    if (search && search.trim() !== '') {
      const searchTerm = search.trim();
      whereClause = {
        OR: [
          { name: { contains: searchTerm } },
          { usage: { contains: searchTerm } },
          {
            ingredients: {
              some: {
                ingredient: {
                  name: { contains: searchTerm },
                },
              },
            },
          },
        ],
      };
    }

    const medicines = await prisma.medicine.findMany({
      where: whereClause,
      include: {
        ingredients: {
          include: {
            ingredient: true,
          },
        },
      },
      orderBy: {
        id: 'desc',
      },
    });

    // Format the payload to flatten ingredients array for easier consumption on frontend
    const formattedMedicines = medicines.map((med) => ({
      id: med.id,
      name: med.name,
      usage: med.usage,
      dosage: med.dosage,
      sideEffects: med.sideEffects,
      price: med.price,
      ingredients: med.ingredients.map((mi) => mi.ingredient),
    }));

    return res.json(formattedMedicines);
  } catch (error) {
    console.error('Error fetching medicines:', error);
    return res.status(500).json({ error: 'Failed to fetch medicines.' });
  }
};

// POST /api/medicines
const createMedicine = async (req, res) => {
  const { name, usage, dosage, sideEffects, price, ingredients } = req.body;

  if (!name || !usage || !dosage || !sideEffects || price === undefined) {
    return res.status(400).json({ error: 'All fields (name, usage, dosage, sideEffects, price) are required.' });
  }

  const parsedPrice = parseFloat(price);
  if (isNaN(parsedPrice)) {
    return res.status(400).json({ error: 'Price must be a valid number.' });
  }

  try {
    const createdMedicine = await prisma.$transaction(async (tx) => {
      // 1. Process and upsert ingredients
      const ingredientIds = [];
      if (Array.isArray(ingredients) && ingredients.length > 0) {
        for (const ingName of ingredients) {
          if (ingName && ingName.trim() !== '') {
            const trimmedName = ingName.trim();
            const ing = await tx.ingredient.upsert({
              where: { name: trimmedName },
              update: {},
              create: { name: trimmedName },
            });
            ingredientIds.push(ing.id);
          }
        }
      }

      // 2. Create the Medicine along with relations in join table
      const med = await tx.medicine.create({
        data: {
          name: name.trim(),
          usage: usage.trim(),
          dosage: dosage.trim(),
          sideEffects: sideEffects.trim(),
          price: parsedPrice,
          ingredients: {
            create: ingredientIds.map((id) => ({
              ingredientId: id,
            })),
          },
        },
        include: {
          ingredients: {
            include: {
              ingredient: true,
            },
          },
        },
      });

      return med;
    });

    const formattedMedicine = {
      id: createdMedicine.id,
      name: createdMedicine.name,
      usage: createdMedicine.usage,
      dosage: createdMedicine.dosage,
      sideEffects: createdMedicine.sideEffects,
      price: createdMedicine.price,
      ingredients: createdMedicine.ingredients.map((mi) => mi.ingredient),
    };

    return res.status(201).json(formattedMedicine);
  } catch (error) {
    console.error('Error creating medicine:', error);
    return res.status(500).json({ error: 'Failed to create medicine.' });
  }
};

// PUT /api/medicines/:id
const updateMedicine = async (req, res) => {
  const { id } = req.params;
  const { name, usage, dosage, sideEffects, price, ingredients } = req.body;

  if (!id) {
    return res.status(400).json({ error: 'Medicine ID is required.' });
  }

  if (!name || !usage || !dosage || !sideEffects || price === undefined) {
    return res.status(400).json({ error: 'All fields (name, usage, dosage, sideEffects, price) are required.' });
  }

  const parsedPrice = parseFloat(price);
  if (isNaN(parsedPrice)) {
    return res.status(400).json({ error: 'Price must be a valid number.' });
  }

  try {
    const updatedMedicine = await prisma.$transaction(async (tx) => {
      // 1. Process and upsert ingredients to get correct IDs
      const ingredientIds = [];
      if (Array.isArray(ingredients)) {
        for (const ingName of ingredients) {
          if (ingName && ingName.trim() !== '') {
            const trimmedName = ingName.trim();
            const ing = await tx.ingredient.upsert({
              where: { name: trimmedName },
              update: {},
              create: { name: trimmedName },
            });
            ingredientIds.push(ing.id);
          }
        }
      }

      // 2. Clear old ingredient links in the join table
      await tx.medicineIngredient.deleteMany({
        where: { medicineId: id },
      });

      // 3. Update medicine and recreate ingredients relations
      const med = await tx.medicine.update({
        where: { id: id },
        data: {
          name: name.trim(),
          usage: usage.trim(),
          dosage: dosage.trim(),
          sideEffects: sideEffects.trim(),
          price: parsedPrice,
          ingredients: {
            create: ingredientIds.map((id) => ({
              ingredientId: id,
            })),
          },
        },
        include: {
          ingredients: {
            include: {
              ingredient: true,
            },
          },
        },
      });

      return med;
    });

    const formattedMedicine = {
      id: updatedMedicine.id,
      name: updatedMedicine.name,
      usage: updatedMedicine.usage,
      dosage: updatedMedicine.dosage,
      sideEffects: updatedMedicine.sideEffects,
      price: updatedMedicine.price,
      ingredients: updatedMedicine.ingredients.map((mi) => mi.ingredient),
    };

    return res.json(formattedMedicine);
  } catch (error) {
    console.error('Error updating medicine:', error);
    return res.status(500).json({ error: 'Failed to update medicine.' });
  }
};

// DELETE /api/medicines/:id
const deleteMedicine = async (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({ error: 'Medicine ID is required.' });
  }

  try {
    await prisma.medicine.delete({
      where: { id: id },
    });

    return res.json({ message: 'Medicine deleted successfully.' });
  } catch (error) {
    console.error('Error deleting medicine:', error);
    return res.status(500).json({ error: 'Failed to delete medicine.' });
  }
};

module.exports = {
  getMedicines,
  createMedicine,
  updateMedicine,
  deleteMedicine,
};
