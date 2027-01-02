import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { getModelToken } from '@nestjs/mongoose';
import * as bcrypt from 'bcryptjs';
import { Model } from 'mongoose';
import { AppModule } from '../app.module';
import { UsersService } from '../users/users.service';
import { ProductsService } from '../products/products.service';
import { Product } from '../products/product.schema';
import { Role } from '../common/enums/role.enum';
import { Division } from '../common/enums/division.enum';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const usersService = app.get(UsersService);
  const productsService = app.get(ProductsService);
  const productModel = app.get<Model<Product>>(getModelToken(Product.name));

  // Remove any legacy non-pharmaceutical products so catalogue is 100% Pharma-only
  const removed = await productModel.deleteMany({ division: { $ne: Division.PHARMACEUTICALS } });
  if (removed.deletedCount > 0) {
    console.log(`Removed ${removed.deletedCount} legacy non-pharmaceutical product(s).`);
  }

  const config = app.get(ConfigService);
  const adminEmail = (config.get<string>('ADMIN_EMAIL') || 'contact.sevainternational@gmail.com').toLowerCase().trim();
  const adminPassword = config.get<string>('ADMIN_PASSWORD') || 'ChangeMe@2027!';

  const existingAdmin = await usersService.findByEmailWithPassword(adminEmail);
  const adminHash = await bcrypt.hash(adminPassword, 12);
  if (!existingAdmin) {
    await usersService.create({
      name: 'Seva International Admin',
      email: adminEmail,
      passwordHash: adminHash,
      phone: '+91 9119595951',
      companyName: 'Seva International Pvt. Ltd.',
      role: Role.ADMIN,
      approvalStatus: 'APPROVED',
      isActive: true,
      licenceVerified: true,
    });
    console.log(`Created primary admin account: ${adminEmail}`);
  } else {
    await usersService.updatePasswordAndClearReset(existingAdmin._id.toString(), adminHash);
    console.log(`Synced primary admin password with .env for: ${adminEmail}`);
  }

  const samplePharmaProducts = [
    {
      name: 'Amoxicillin + Clavulanate 625mg Tablets',
      slug: 'amoxicillin-clavulanate-625mg-tablets',
      division: Division.PHARMACEUTICALS,
      category: 'Antibiotics',
      genericName: 'Amoxicillin & Potassium Clavulanate',
      dosageStrength: '625mg',
      dosageForm: 'Film-Coated Tablet',
      packaging: '10x10 Alu-Alu Strip Box',
      stock: 250,
      description: 'Broad-spectrum antibiotic formulation supplied strictly on a B2B/B2C quotation basis subject to licence and prescription verification.',
      images: ['/images/division-pharma.jpg'],
      featured: true,
      requiresPrescription: true,
      requiresDrugLicence: true,
      isRestrictedProduct: true,
      moq: '100 Boxes',
    },
    {
      name: 'Pantoprazole 40mg Gastro-Resistant Tablets',
      slug: 'pantoprazole-40mg-tablets',
      division: Division.PHARMACEUTICALS,
      category: 'Gastrointestinal Medicines',
      genericName: 'Pantoprazole Sodium',
      dosageStrength: '40mg',
      dosageForm: 'Enteric-Coated Tablet',
      packaging: '10x10 Blister Pack',
      stock: 400,
      description: 'Proton pump inhibitor formulation for hospital, clinic, and wholesale distribution enquiries across India.',
      images: ['/images/hero-pharma-trade.jpg'],
      featured: true,
      requiresPrescription: true,
      requiresDrugLicence: true,
      isRestrictedProduct: true,
      moq: '100 Boxes',
    },
    {
      name: 'Azithromycin 500mg Tablets',
      slug: 'azithromycin-500mg-tablets',
      division: Division.PHARMACEUTICALS,
      category: 'Tablets',
      genericName: 'Azithromycin Dihydrate',
      dosageStrength: '500mg',
      dosageForm: 'Film-Coated Tablet',
      packaging: '10x5 Blister Pack',
      stock: 300,
      description: 'Macrolide antibiotic tablets available for institutional and distributor quotation enquiries across India.',
      images: ['/images/division-pharma.jpg'],
      featured: true,
      requiresPrescription: true,
      requiresDrugLicence: true,
      isRestrictedProduct: true,
      moq: '100 Boxes',
    },
    {
      name: 'Telmisartan 40mg Tablets',
      slug: 'telmisartan-40mg-tablets',
      division: Division.PHARMACEUTICALS,
      category: 'Cardiovascular Medicines',
      genericName: 'Telmisartan',
      dosageStrength: '40mg',
      dosageForm: 'Uncoated Tablet',
      packaging: '10x10 Alu-Alu Pack',
      stock: 180,
      description: 'Antihypertensive formulation for chronic care wholesale and pharmacy distribution enquiries.',
      images: ['/images/hero-pharma-trade.jpg'],
      featured: true,
      requiresPrescription: true,
      requiresDrugLicence: true,
      isRestrictedProduct: true,
      moq: '100 Boxes',
    },
    {
      name: 'Aceclofenac + Paracetamol Tablets',
      slug: 'aceclofenac-paracetamol-tablets',
      division: Division.PHARMACEUTICALS,
      category: 'Pain Management Medicines',
      genericName: 'Aceclofenac 100mg + Paracetamol 325mg',
      dosageStrength: '100mg / 325mg',
      dosageForm: 'Film-Coated Tablet',
      packaging: '10x10 Blister Box',
      stock: 320,
      description: 'Analgesic and anti-inflammatory combination formulation supplied strictly via verified quotation orders.',
      images: ['/images/division-pharma.jpg'],
      featured: true,
      requiresPrescription: true,
      requiresDrugLicence: true,
      isRestrictedProduct: true,
      moq: '100 Boxes',
    },
    {
      name: 'Multivitamin & Mineral Capsules',
      slug: 'multivitamin-mineral-capsules',
      division: Division.PHARMACEUTICALS,
      category: 'Vitamins and Supplements',
      genericName: 'Multivitamins & Trace Minerals',
      dosageStrength: 'Standard',
      dosageForm: 'Softgel Capsule',
      packaging: '10x15 Strip Pack',
      stock: 500,
      description: 'Clinical nutrition formulation available for bulk institutional, pharmacy, and distributor quotations.',
      images: ['/images/division-pharma.jpg'],
      featured: true,
      requiresPrescription: false,
      requiresDrugLicence: true,
      isRestrictedProduct: false,
      moq: '50 Boxes',
    },
    {
      name: 'Ceftriaxone 1g Sterile Injection',
      slug: 'ceftriaxone-1g-injection',
      division: Division.PHARMACEUTICALS,
      category: 'Injections',
      genericName: 'Ceftriaxone Sodium',
      dosageStrength: '1g',
      dosageForm: 'Dry Powder Vial for Injection',
      packaging: 'Single Vial with WFI',
      stock: 150,
      description: 'Hospital-grade sterile parenteral vial for institutional and licensed B2B supply.',
      images: ['/images/hero-pharma-trade.jpg'],
      featured: false,
      requiresPrescription: true,
      requiresDrugLicence: true,
      isRestrictedProduct: true,
      moq: '100 Vials',
    },
    {
      name: 'Mupirocin 2% w/w Topical Ointment',
      slug: 'mupirocin-2-ointment',
      division: Division.PHARMACEUTICALS,
      category: 'Dermatology Medicines',
      genericName: 'Mupirocin',
      dosageStrength: '2% w/w',
      dosageForm: 'Prescription Topical Ointment',
      packaging: '5g / 15g Lami Tube',
      stock: 200,
      description: 'Prescription dermatology medicine supplied on quotation basis to licensed pharmacies and clinics.',
      images: ['/images/division-pharma.jpg'],
      featured: false,
      requiresPrescription: true,
      requiresDrugLicence: true,
      isRestrictedProduct: true,
      moq: '100 Tubes',
    },
  ];

  for (const prod of samplePharmaProducts) {
    try {
      await productsService.findBySlug(prod.slug);
      console.log(`Skipped existing product: ${prod.name}`);
    } catch {
      await productsService.create(prod as any);
      console.log(`Seeded pharma product: ${prod.name}`);
    }
  }

  await app.close();
  console.log('Pharmaceuticals seeding complete.');
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
