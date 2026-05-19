const fs = require('fs');
const path = require('path');
const FormData = require('form-data');

const STRAPI_URL = 'http://localhost:1337';
const FRONTEND_PUBLIC = '/Users/pravash/work/merch-studio-new/merch-studio/public';

const products = [
  {
    name: 'Seasonal gift',
    material: '100% Organic Cotton',
    moq: '50 units',
    category: 'Gifting Suites',
    featured: true,
    imagePath: path.join(FRONTEND_PUBLIC, 'seasonal gift.png')
  },
  {
    name: 'Classy Notebook Pen Set',
    material: 'Bamboo & Recycled Paper',
    moq: '100 units',
    category: 'Gifting Suites',
    featured: true,
    imagePath: path.join(FRONTEND_PUBLIC, 'Classy Notebook Pen Set.png')
  },
  {
    name: 'Corporate essentials kit - Copy',
    material: 'Reusable Canvas Fabric',
    moq: '200 units',
    category: 'Apparel',
    featured: true,
    imagePath: path.join(FRONTEND_PUBLIC, 'corporate essentials kit - Copy.png')
  },
  {
    name: 'DRINKWARE',
    material: 'High Quality Ceramic',
    moq: '75 units',
    category: 'Gifting Suites',
    featured: false,
    imagePath: path.join(FRONTEND_PUBLIC, 'DRINKWARE.png')
  },
  {
    name: 'Luxury Gift Box Set',
    material: 'Recycled Packaging',
    moq: '30 units',
    category: 'Gifting Suites',
    featured: false,
    imagePath: path.join(FRONTEND_PUBLIC, 'Luxury Gift Box Set.jpg')
  },
  {
    name: 'Custom Uniform',
    material: 'Leather Finish + Metal Pen',
    moq: '150 units',
    category: 'Apparel',
    featured: false,
    imagePath: path.join(FRONTEND_PUBLIC, 'Custom Uniform.png')
  }
];

async function uploadImage(imagePath) {
  if (!fs.existsSync(imagePath)) {
    console.warn(`⚠️  Image not found: ${imagePath}`);
    return null;
  }

  const form = new FormData();
  form.append('files', fs.createReadStream(imagePath), path.basename(imagePath));

  try {
    const response = await fetch(`${STRAPI_URL}/api/upload`, {
      method: 'POST',
      body: form,
      headers: form.getHeaders(),
    });

    if (!response.ok) {
      console.error(`Upload failed for ${imagePath}: ${response.statusText}`);
      return null;
    }

    const data = await response.json();
    return data[0]?.id;
  } catch (error) {
    console.error(`Error uploading image: ${error.message}`);
    return null;
  }
}

async function createProduct(product, imageId) {
  try {
    const payload = {
      data: {
        name: product.name,
        material: product.material,
        moq: product.moq,
        category: product.category,
        featured: product.featured,
      }
    };

    if (imageId) {
      payload.data.image = imageId;
    }

    const response = await fetch(`${STRAPI_URL}/api/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error(`Failed to create product "${product.name}": ${JSON.stringify(error)}`);
      return null;
    }

    const data = await response.json();
    console.log(`✅ Created: ${product.name}`);
    return data.data;
  } catch (error) {
    console.error(`Error creating product: ${error.message}`);
    return null;
  }
}

async function seedProducts() {
  console.log('🌱 Starting product seeding...\n');

  for (const product of products) {
    console.log(`Processing: ${product.name}`);

    // Upload image
    let imageId = null;
    if (product.imagePath && fs.existsSync(product.imagePath)) {
      imageId = await uploadImage(product.imagePath);
      if (imageId) {
        console.log(`  📸 Image uploaded: ${imageId}`);
      }
    }

    // Create product
    await createProduct(product, imageId);
    console.log('');
  }

  console.log('✨ Product seeding completed!');
}

seedProducts().catch(console.error);
