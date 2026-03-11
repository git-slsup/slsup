import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Role, RolePermission } from '../models/role.model';

dotenv.config();

const rolesData = [
    { role_id: 'R-001', role_name: 'Student', description: 'Regular student access to courses and grades', status: 'active' },
    { role_id: 'R-002', role_name: 'Faculty', description: 'Instructor access to courses, grades, and assignments', status: 'active' },
    { role_id: 'R-003', role_name: 'Administrator', description: 'Full system access and management', status: 'active' },
    { role_id: 'R-004', role_name: 'Department Head', description: 'Department management and reporting', status: 'active' },
    { role_id: 'R-005', role_name: 'Registrar', description: 'Record management and academic administration', status: 'active' },
    { role_id: 'R-006', role_name: 'Librarian', description: 'Library resource management', status: 'active' },
];

const permissionsData = [
    // User Management
    { role_id: 'R-003', permission: 'view_users', category: 'User Management' },
    { role_id: 'R-003', permission: 'create_users', category: 'User Management' },
    { role_id: 'R-003', permission: 'edit_users', category: 'User Management' },
    { role_id: 'R-003', permission: 'delete_users', category: 'User Management' },
    // Course Management
    { role_id: 'R-003', permission: 'view_courses', category: 'Course Management' },
    { role_id: 'R-003', permission: 'create_courses', category: 'Course Management' },
    { role_id: 'R-003', permission: 'edit_courses', category: 'Course Management' },
    { role_id: 'R-003', permission: 'delete_courses', category: 'Course Management' },
    // Grade Management
    { role_id: 'R-003', permission: 'view_grades', category: 'Grade Management' },
    { role_id: 'R-002', permission: 'view_grades', category: 'Grade Management' },
    { role_id: 'R-002', permission: 'submit_grades', category: 'Grade Management' },
    { role_id: 'R-002', permission: 'modify_grades', category: 'Grade Management' },
    { role_id: 'R-001', permission: 'view_grades', category: 'Grade Management' }, // Students view own grades usually
];

async function seed() {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/slsu_portal'; // Default or from env

    try {
        await mongoose.connect(mongoUri);
        console.log('Connected to MongoDB.');

        // Clear existing
        await Role.deleteMany({});
        await RolePermission.deleteMany({});
        console.log('Cleared existing roles and permissions.');

        // Insert Roles
        // @ts-ignore
        await Role.insertMany(rolesData);
        console.log('Inserted roles.');

        // Insert Permissions
        await RolePermission.insertMany(permissionsData);
        console.log('Inserted permissions.');

        console.log('Seeding complete.');
        process.exit(0);
    } catch (error) {
        console.error('Seeding error:', error);
        process.exit(1);
    }
}

seed();
