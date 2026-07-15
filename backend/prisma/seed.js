const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seeding...');

  // 1. Clear old data
  console.log('Clearing old records...');
  await prisma.medicineIngredient.deleteMany({});
  await prisma.ingredient.deleteMany({});
  await prisma.medicine.deleteMany({});
  await prisma.user.deleteMany({});

  // 2. Hash default account passwords
  console.log('Hashing credentials...');
  const salt = await bcrypt.genSalt(10);
  const adminPassword = await bcrypt.hash('admin123', salt);
  const userPassword = await bcrypt.hash('user123', salt);

  // 3. Create users
  console.log('Creating accounts...');
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@medx.com',
      password: adminPassword,
      role: 'ADMIN',
    },
  });

  const standardUser = await prisma.user.create({
    data: {
      email: 'user@medx.com',
      password: userPassword,
      role: 'USER',
    },
  });

  console.log(`Accounts seeded successfully.`);

  // 4. Create base medicines
  console.log('Creating custom medicines and matching ingredients...');

  const rawMedicines = [
    {
      name: 'ACIPS DSR CAP',
      usage: 'Used for treating gastroesophageal reflux disease (GERD), acidity, heartburn, and difficulty swallowing.',
      dosage: 'Take 1 capsule daily in the morning on an empty stomach (30 minutes before food) or as directed.',
      sideEffects: 'Dry mouth, headache, stomach discomfort, flatulence.',
      price: 120.00,
      ingredients: ['Rabeprazole 20mg', 'Domperidone 30mg (Sustain Release)']
    },
    {
      name: 'ACIPS 40 MG INJ',
      usage: 'Administered for severe gastroesophageal reflux disease (GERD), stomach ulcers, and acid reflux conditions.',
      dosage: 'Administered intravenously by a healthcare professional as directed.',
      sideEffects: 'Injection site pain, headache, nausea, mild stomach pain.',
      price: 45.00,
      ingredients: ['Esomeprazole Sodium 40mg']
    },
    {
      name: 'ADONIC PLUS TAB',
      usage: 'Used to relieve pain, swelling, and inflammation in muscle pain, rheumatoid arthritis, osteoarthritis, and joint pain.',
      dosage: 'Take 1 tablet twice daily after meals.',
      sideEffects: 'Nausea, indigestion, stomach pain, dizziness.',
      price: 85.00,
      ingredients: ['Aceclofenac 100mg', 'Paracetamol 325mg', 'Serratiopeptidase 15mg']
    },
    {
      name: 'AMNILAC CV 625 TAB',
      usage: 'Antibiotic formulation used to treat bacterial infections of the lungs, sinuses, ears, skin, and urinary tract.',
      dosage: 'Take 1 tablet twice daily, preferably with food to avoid stomach upset.',
      sideEffects: 'Diarrhea, nausea, vomiting, skin rashes or hives.',
      price: 168.00,
      ingredients: ['Amoxicillin 500mg', 'Clavulanic Acid 125mg']
    },
    {
      name: 'CALMATE FORTE TAB',
      usage: 'Nutritional supplement used to treat calcium deficiency, strengthen bones, and manage osteoporosis.',
      dosage: 'Take 1 tablet daily or as directed by your physician.',
      sideEffects: 'Mild constipation, stomach upset, flatulence.',
      price: 110.00,
      ingredients: ['Calcium Citrate 1000mg', 'Zinc 11mg', 'Vitamin D3 200IU', 'Magnesium 240mg']
    },
    {
      name: 'DECANIS 25 MG INJ',
      usage: 'Used in the treatment of osteoporosis in postmenopausal women and to manage anemia caused by chronic kidney disease.',
      dosage: 'Administered as a deep intramuscular injection once every 1 to 3 weeks.',
      sideEffects: 'Fluid retention, acne, nausea, changes in liver function.',
      price: 150.00,
      ingredients: ['Nandrolone Decanoate 25mg']
    },
    {
      name: 'DECANIS 50 MG INJ',
      usage: 'Used to treat osteoporosis, manage anemia, and help rebuild tissues in muscle-wasting disorders.',
      dosage: 'Administered as an intramuscular injection as prescribed by a medical specialist.',
      sideEffects: 'Fluid retention, acne, voice change (hoarseness), liver enzymes fluctuation.',
      price: 280.00,
      ingredients: ['Nandrolone Decanoate 50mg']
    },
    {
      name: 'DOLONIS 90 MG TAB',
      usage: 'A painkiller used to relieve pain and swelling associated with osteoarthritis, rheumatoid arthritis, and gouty arthritis.',
      dosage: 'Take 1 tablet daily or as prescribed by a physician.',
      sideEffects: 'Stomach pain, ankle swelling (edema), high blood pressure, headache.',
      price: 95.00,
      ingredients: ['Etoricoxib 90mg']
    },
    {
      name: 'DOLONIS GEL',
      usage: 'Topical gel used to relieve localized musculoskeletal pain, joint stiffness, sprains, strains, and backaches.',
      dosage: 'Apply a small amount to the affected area and massage gently 3 to 4 times a day.',
      sideEffects: 'Mild skin irritation, redness, scaling, or burning sensation at application site.',
      price: 75.00,
      ingredients: ['Diclofenac', 'Linseed Oil', 'Methyl Salicylate', 'Menthol']
    },
    {
      name: 'DOLONIS MR TAB',
      usage: 'Used to relieve pain, swelling, and inflammation associated with painful muscle spasms.',
      dosage: 'Take 1 tablet twice daily after meals or as prescribed.',
      sideEffects: 'Drowsiness, dizziness, nausea, heartburn.',
      price: 90.00,
      ingredients: ['Diclofenac 50mg', 'Paracetamol 325mg', 'Chlorzoxazone 500mg']
    },
    {
      name: 'DOLONIS OIL',
      usage: 'Massage oil used for the relief of joint pain, backache, arthritic discomfort, and muscle stiffness.',
      dosage: 'Apply a few drops to the painful area and massage gently twice daily.',
      sideEffects: 'Hypersensitive skin reaction (rare).',
      price: 115.00,
      ingredients: ['Pain Relieving Oil base', 'Olive Oil', 'Aloe Vera', 'Vitamin A', 'Vitamin D', 'Vitamin E']
    },
    {
      name: 'FIXILAC TAB',
      usage: 'Antibiotic with beneficial bacterial spores used to treat infections of the lungs, sinuses, throat, and urinary tract.',
      dosage: 'Take 1 tablet twice daily as prescribed.',
      sideEffects: 'Mild diarrhea, stomach ache, indigestion.',
      price: 110.00,
      ingredients: ['Cefixime 200mg', 'Lactic Acid Bacillus 2.5 Billion']
    },
    {
      name: 'FIXILAC SB 1.5 GM',
      usage: 'Broad-spectrum injectable antibiotic used for treating severe bacterial infections such as blood poisoning, pelvic inflammatory disease, and joint infections.',
      dosage: 'Administered intravenously or intramuscularly by a healthcare provider.',
      sideEffects: 'Diarrhea, skin rash, changes in blood cell counts.',
      price: 320.00,
      ingredients: ['Cefoperazone 1gm', 'Sulbactam 500mg']
    },
    {
      name: 'GALETAN AM TAB',
      usage: 'Used to treat high blood pressure (hypertension) to help prevent future strokes and heart attacks.',
      dosage: 'Take 1 tablet daily or as prescribed by a cardiologist.',
      sideEffects: 'Ankle swelling (edema), headache, dizziness, fatigue.',
      price: 85.00,
      ingredients: ['Telmisartan 40mg', 'Amlodipine 5mg']
    },
    {
      name: 'GLONIS XT TAB',
      usage: 'An iron supplement used to prevent and treat nutritional deficiencies and iron deficiency anemia, especially during pregnancy.',
      dosage: 'Take 1 tablet daily after food or as directed by a gynecologist.',
      sideEffects: 'Dark stools, constipation, nausea, stomach cramps.',
      price: 125.00,
      ingredients: ['Ferrous Ascorbate 100mg', 'Folic Acid 1.5mg']
    },
    {
      name: 'GLORY CAP',
      usage: 'Daily nutritional supplement that helps improve energy levels, reduce tiredness, and boost overall immune health.',
      dosage: 'Take 1 capsule daily after breakfast.',
      sideEffects: 'Mild stomach discomfort (rare).',
      price: 140.00,
      ingredients: ['Ginseng extract', 'Multivitamins', 'Multiminerals']
    },
    {
      name: 'MYCONINS OD CAP',
      usage: 'Used to treat nerve damage, diabetic neuropathy, peripheral neuropathy, and nutritional deficiencies.',
      dosage: 'Take 1 capsule once daily with water.',
      sideEffects: 'Mild nausea, headache, loss of appetite.',
      price: 190.00,
      ingredients: ['Methylcobalamin 1500mcg', 'Alpha Lipoic Acid 100mg', 'Pyridoxine 3mg', 'Folic Acid 1.5mg']
    },
    {
      name: 'PANTONIS D TAB',
      usage: 'Helps in treating acidity, gastroesophageal reflux disease (GERD), gas, and symptoms of indigestion or stomach ulcers.',
      dosage: 'Take 1 tablet daily in the morning, 30-40 minutes before breakfast.',
      sideEffects: 'Dry mouth, headache, diarrhea, flatulence.',
      price: 105.00,
      ingredients: ['Pantoprazole 40mg', 'Domperidone 10mg']
    },
    {
      name: 'SUCNIS O SUSP',
      usage: 'An antacid suspension used to treat and heal ulcers in the stomach and intestines, providing anesthetic relief from pain.',
      dosage: 'Take 2 teaspoons (10ml) 3 to 4 times a day, 1 hour before meals.',
      sideEffects: 'Constipation, dry mouth, dizziness, drowsiness.',
      price: 160.00,
      ingredients: ['Sucralfate 1gm', 'Oxetacaine 20mg (Sugar Free)']
    },
    {
      name: 'SUCNIS SUSP',
      usage: 'Used to treat and prevent stomach ulcers by forming a protective layer over the ulcerated tissue.',
      dosage: 'Take 2 teaspoons (10ml) 4 times a day on an empty stomach.',
      sideEffects: 'Constipation, dry mouth.',
      price: 110.00,
      ingredients: ['Sucralfate 1gm (Sugar Free)']
    },
    {
      name: 'TERVENT A SYP',
      usage: 'A cough syrup used to relieve productive (wet) cough, chest congestion, asthma, and airway constriction.',
      dosage: 'Take 5ml to 10ml three times daily or as advised.',
      sideEffects: 'Muscle tremors, increased heart rate, dizziness, nausea.',
      price: 85.00,
      ingredients: ['Terbutaline Sulphate 1.5mg', 'Ambroxol 15mg', 'Menthol 1mg', 'Guaiphenesin 50mg']
    }
  ];

  for (const m of rawMedicines) {
    // A. Upsert ingredients first and collect their objects
    const ingredientObjects = [];
    for (const ingName of m.ingredients) {
      const ing = await prisma.ingredient.upsert({
        where: { name: ingName },
        update: {},
        create: { name: ingName }
      });
      ingredientObjects.push(ing);
    }

    // B. Create the medicine and connect the ingredients using the MedicineIngredient join table
    await prisma.medicine.create({
      data: {
        name: m.name,
        usage: m.usage,
        dosage: m.dosage,
        sideEffects: m.sideEffects,
        price: m.price,
        ingredients: {
          create: ingredientObjects.map((ing) => ({
            ingredientId: ing.id
          }))
        }
      }
    });
  }

  console.log('Seeded 21 custom medicines successfully!');
  console.log('Database seeding complete!');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
