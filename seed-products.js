/**
 * Seed Script - Populate Database with Sample Products
 * Chạy: node seed-products.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');
const connectDatabase = require('./config/database');

const sampleProducts = [
  // Áo thun
  {
    name: 'Áo thun nam cổ tròn basic',
    category: 'Áo thun',
    brand: 'Coolmate',
    price: 199000,
    attributes: {
      color: ['Đen', 'Trắng', 'Xám', 'Navy'],
      size: ['S', 'M', 'L', 'XL', 'XXL'],
      material: 'Cotton 100%',
      style: 'Basic',
      pattern: 'Trơn',
      season: 'Cả năm'
    },
    status: 'active'
  },
  {
    name: 'Áo thun nữ tay lỡ họa tiết',
    category: 'Áo thun',
    brand: 'Canifa',
    price: 259000,
    attributes: {
      color: ['Hồng', 'Xanh dương', 'Trắng'],
      size: ['S', 'M', 'L'],
      material: 'Cotton pha',
      style: 'Oversize',
      pattern: 'Họa tiết',
      season: 'Hạ'
    },
    status: 'active'
  },
  {
    name: 'Áo thun unisex graphic design',
    category: 'Áo thun',
    brand: 'Local Brand',
    price: 299000,
    attributes: {
      color: ['Đen', 'Trắng'],
      size: ['M', 'L', 'XL'],
      material: 'Cotton organic',
      style: 'Streetwear',
      pattern: 'In họa',
      season: 'Cả năm'
    },
    status: 'active'
  },

  // Áo sơ mi
  {
    name: 'Áo sơ mi nam công sở',
    category: 'Áo sơ mi',
    brand: 'Việt Tiến',
    price: 450000,
    attributes: {
      color: ['Trắng', 'Xanh dương', 'Xám'],
      size: ['M', 'L', 'XL'],
      material: 'Cotton',
      style: 'Công sở',
      pattern: 'Trơn',
      season: 'Cả năm'
    },
    status: 'active'
  },
  {
    name: 'Áo sơ mi nữ hoa nhí',
    category: 'Áo sơ mi',
    brand: 'Canifa',
    price: 389000,
    attributes: {
      color: ['Trắng', 'Hồng', 'Xanh lá'],
      size: ['S', 'M', 'L'],
      material: 'Vải voan',
      style: 'Romantic',
      pattern: 'Hoa nhí',
      season: 'Xuân'
    },
    status: 'active'
  },
  {
    name: 'Áo sơ mi nam kẻ sọc',
    category: 'Áo sơ mi',
    brand: 'Gino',
    price: 520000,
    attributes: {
      color: ['Trắng/Xanh', 'Trắng/Đỏ'],
      size: ['L', 'XL', 'XXL'],
      material: 'Cotton pha',
      style: 'Casual',
      pattern: 'Kẻ sọc',
      season: 'Cả năm'
    },
    status: 'active'
  },

  // Áo khoác
  {
    name: 'Áo khoác bomber nam',
    category: 'Áo khoác',
    brand: 'No Brand',
    price: 750000,
    attributes: {
      color: ['Đen', 'Navy', 'Xám'],
      size: ['M', 'L', 'XL'],
      material: 'Polyester',
      style: 'Bomber',
      pattern: 'Trơn',
      season: 'Thu'
    },
    status: 'active'
  },
  {
    name: 'Áo khoác cardigan nữ',
    category: 'Áo khoác',
    brand: 'Local Brand',
    price: 420000,
    attributes: {
      color: ['Be', 'Xanh dương', 'Đỏ'],
      size: ['S', 'M', 'L'],
      material: 'Len acrylic',
      style: 'Cardigan',
      pattern: 'Đan',
      season: 'Đông'
    },
    status: 'active'
  },

  // Quần jean
  {
    name: 'Quần jean nam slim fit',
    category: 'Quần jean',
    brand: 'Levi\'s',
    price: 890000,
    attributes: {
      color: ['Xanh đậm', 'Xanh nhạt', 'Đen'],
      size: ['29', '30', '31', '32', '33'],
      material: 'Denim',
      style: 'Slim fit',
      pattern: 'Trơn',
      season: 'Cả năm'
    },
    status: 'active'
  },
  {
    name: 'Quần jean nữ skinny',
    category: 'Quần jean',
    brand: 'Lee',
    price: 720000,
    attributes: {
      color: ['Xanh đậm', 'Xanh nhạt'],
      size: ['25', '26', '27', '28'],
      material: 'Denim co giãn',
      style: 'Skinny',
      pattern: 'Trơn',
      season: 'Cả năm'
    },
    status: 'active'
  },

  // Quần short
  {
    name: 'Quần short nam thể thao',
    category: 'Quần short',
    brand: 'Adidas',
    price: 350000,
    attributes: {
      color: ['Đen', 'Trắng', 'Xanh dương'],
      size: ['M', 'L', 'XL'],
      material: 'Polyester',
      style: 'Thể thao',
      pattern: 'Trơn',
      season: 'Hạ'
    },
    status: 'active'
  },
  {
    name: 'Quần short nữ denim',
    category: 'Quần short',
    brand: 'Canifa',
    price: 280000,
    attributes: {
      color: ['Xanh nhạt', 'Xanh đậm'],
      size: ['25', '26', '27'],
      material: 'Denim',
      style: 'Casual',
      pattern: 'Trơn',
      season: 'Hạ'
    },
    status: 'active'
  },

  // Váy
  {
    name: 'Váy maxi hoa nhí',
    category: 'Váy',
    brand: 'Local Brand',
    price: 650000,
    attributes: {
      color: ['Đỏ', 'Xanh dương', 'Hồng'],
      size: ['S', 'M', 'L'],
      material: 'Cotton',
      style: 'Maxi',
      pattern: 'Hoa nhí',
      season: 'Xuân'
    },
    status: 'active'
  },
  {
    name: 'Váy baby doll ngắn',
    category: 'Váy',
    brand: 'Shein',
    price: 320000,
    attributes: {
      color: ['Đen', 'Trắng', 'Đỏ'],
      size: ['XS', 'S', 'M'],
      material: 'Voan',
      style: 'Baby doll',
      pattern: 'Trơn',
      season: 'Hạ'
    },
    status: 'active'
  },

  // Đầm
  {
    name: 'Đầm công sở ôm body',
    category: 'Đầm',
    brand: 'Việt Tiến',
    price: 890000,
    attributes: {
      color: ['Đen', 'Navy', 'Xám'],
      size: ['S', 'M', 'L'],
      material: 'Cotton pha',
      style: 'Công sở',
      pattern: 'Trơn',
      season: 'Cả năm'
    },
    status: 'active'
  },
  {
    name: 'Đầm dạ tiệc ren',
    category: 'Đầm',
    brand: 'Local Brand',
    price: 1200000,
    attributes: {
      color: ['Đỏ rượu', 'Vàng gold', 'Đen'],
      size: ['M', 'L'],
      material: 'Lụa',
      style: 'Dạ tiệc',
      pattern: 'Ren',
      season: 'Thu'
    },
    status: 'active'
  },

  // Giày thể thao
  {
    name: 'Giày sneaker nam chạy bộ',
    category: 'Giày thể thao',
    brand: 'Nike',
    price: 2200000,
    attributes: {
      color: ['Trắng', 'Đen', 'Xanh dương'],
      size: ['39', '40', '41', '42', '43'],
      material: 'Mesh + Rubber',
      style: 'Running',
      pattern: 'Trơn',
      season: 'Cả năm'
    },
    status: 'active'
  },
  {
    name: 'Giày sneaker nữ lifestyle',
    category: 'Giày thể thao',
    brand: 'Converse',
    price: 1800000,
    attributes: {
      color: ['Trắng', 'Đen', 'Đỏ'],
      size: ['35', '36', '37', '38'],
      material: 'Canvas',
      style: 'Casual',
      pattern: 'Trơn',
      season: 'Cả năm'
    },
    status: 'active'
  },

  // Giày da
  {
    name: 'Giày da nam Oxford',
    category: 'Giày da',
    brand: 'Clarks',
    price: 3500000,
    attributes: {
      color: ['Nâu', 'Đen'],
      size: ['40', '41', '42', '43'],
      material: 'Da thật',
      style: 'Oxford',
      pattern: 'Trơn',
      season: 'Cả năm'
    },
    status: 'active'
  },
  {
    name: 'Giày da nữ loafers',
    category: 'Giày da',
    brand: 'Local Brand',
    price: 1500000,
    attributes: {
      color: ['Đen', 'Nâu', 'Vàng be'],
      size: ['36', '37', '38', '39'],
      material: 'Da PU',
      style: 'Loafers',
      pattern: 'Trơn',
      season: 'Cả năm'
    },
    status: 'active'
  },

  // Giày cao gót
  {
    name: 'Giày cao gót nude 7cm',
    category: 'Giày cao gót',
    brand: 'Jimmy Choo',
    price: 4500000,
    attributes: {
      color: ['Nude', 'Đen', 'Đỏ'],
      size: ['35', '36', '37', '38'],
      material: 'Da thật',
      style: 'Stiletto',
      pattern: 'Trơn',
      season: 'Cả năm'
    },
    status: 'active'
  },

  // Túi xách
  {
    name: 'Túi tote canvas',
    category: 'Túi xách',
    brand: 'Local Brand',
    price: 450000,
    attributes: {
      color: ['Đen', 'Nâu', 'Trắng'],
      size: ['Standard'],
      material: 'Canvas',
      style: 'Tote',
      pattern: 'Trơn',
      season: 'Cả năm'
    },
    status: 'active'
  },
  {
    name: 'Túi xách da nữ mini',
    category: 'Túi xách',
    brand: 'Gucci',
    price: 8500000,
    attributes: {
      color: ['Đen', 'Nâu', 'Đỏ'],
      size: ['Mini'],
      material: 'Da thật',
      style: 'Crossbody',
      pattern: 'Trơn',
      season: 'Cả năm'
    },
    status: 'active'
  },

  // Ví
  {
    name: 'Ví nam da bò gấp',
    category: 'Ví',
    brand: 'Local Brand',
    price: 350000,
    attributes: {
      color: ['Nâu', 'Đen'],
      size: ['Standard'],
      material: 'Da bò thật',
      style: 'Ví gấp',
      pattern: 'Trơn',
      season: 'Cả năm'
    },
    status: 'active'
  },

  // Mũ
  {
    name: 'Mũ baseball unisex',
    category: 'Mũ',
    brand: 'New Era',
    price: 450000,
    attributes: {
      color: ['Đen', 'Trắng', 'Navy'],
      size: ['M', 'L'],
      material: 'Cotton',
      style: 'Baseball cap',
      pattern: 'Trơn',
      season: 'Cả năm'
    },
    status: 'active'
  },
  {
    name: 'Mũ bucket hat nữ',
    category: 'Mũ',
    brand: 'Local Brand',
    price: 220000,
    attributes: {
      color: ['Be', 'Đen', 'Xanh'],
      size: ['One size'],
      material: 'Cotton',
      style: 'Bucket hat',
      pattern: 'Trơn',
      season: 'Hạ'
    },
    status: 'active'
  },

  // Khăn
  {
    name: 'Khăn choàng cổ len',
    category: 'Khăn',
    brand: 'Local Brand',
    price: 280000,
    attributes: {
      color: ['Xám', 'Đen', 'Trắng'],
      size: ['Standard'],
      material: 'Len acrylic',
      style: 'Choàng cổ',
      pattern: 'Đan',
      season: 'Đông'
    },
    status: 'active'
  },

  // Thắt lưng
  {
    name: 'Thắt lưng da nam',
    category: 'Thắt lưng',
    brand: 'Local Brand',
    price: 320000,
    attributes: {
      color: ['Nâu', 'Đen'],
      size: ['105cm', '110cm', '115cm'],
      material: 'Da thật',
      style: 'Casual',
      pattern: 'Trơn',
      season: 'Cả năm'
    },
    status: 'active'
  },

  // Dép
  {
    name: 'Dép nam quai ngang',
    category: 'Dép',
    brand: 'Biti\'s',
    price: 180000,
    attributes: {
      color: ['Đen', 'Nâu'],
      size: ['39', '40', '41', '42'],
      material: 'Nhựa',
      style: 'Quai ngang',
      pattern: 'Trơn',
      season: 'Cả năm'
    },
    status: 'active'
  },

  // Sandal
  {
    name: 'Sandal nữ đế bệt',
    category: 'Sandal',
    brand: 'Local Brand',
    price: 250000,
    attributes: {
      color: ['Đen', 'Nâu', 'Be'],
      size: ['35', '36', '37', '38'],
      material: 'Da PU',
      style: 'Đế bệt',
      pattern: 'Trơn',
      season: 'Hạ'
    },
    status: 'active'
  },

  // Khác
  {
    name: 'Đồng hồ đeo tay unisex',
    category: 'Khác',
    brand: 'Casio',
    price: 1200000,
    attributes: {
      color: ['Đen', 'Bạc'],
      size: ['Standard'],
      material: 'Nhựa + Thép',
      style: 'Digital',
      pattern: 'Trơn',
      season: 'Cả năm'
    },
    status: 'active'
  }
];

async function seedProducts() {
  try {
    // Connect to database
    await connectDatabase();

    // Clear existing products
    await Product.deleteMany({});
    console.log('🗑️  Cleared existing products');

    // Insert new products
    const products = await Product.insertMany(sampleProducts);
    console.log(`✅ Successfully seeded ${products.length} products`);

    // Display summary
    const categoryStats = {};
    products.forEach(product => {
      categoryStats[product.category] = (categoryStats[product.category] || 0) + 1;
    });

    console.log('\n📊 Category Summary:');
    Object.entries(categoryStats).forEach(([category, count]) => {
      console.log(`  ${category}: ${count} products`);
    });

    console.log('\n🎉 Database seeded successfully!');
    console.log('📝 You can now run the API to generate descriptions for these products');

  } catch (error) {
    console.error('❌ Error seeding products:', error);
  } finally {
    // Close database connection
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
    process.exit(0);
  }
}

// Run if executed directly
if (require.main === module) {
  seedProducts();
}

module.exports = { seedProducts, sampleProducts };