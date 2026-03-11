import mongoose, { Schema, Document } from 'mongoose';

// --- Roles ---
export interface IRole extends Document {
    role_id: string;
    role_name: string;
    description?: string;
    status: 'active' | 'inactive';
    created_at: Date;
}

const RoleSchema: Schema = new Schema({
    role_id: { type: String, required: true, unique: true },
    role_name: { type: String, required: true, unique: true },
    description: { type: String },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    created_at: { type: Date, default: Date.now },
});

export const Role = mongoose.model<IRole>('Role', RoleSchema);

// --- Role Permissions ---
export interface IRolePermission extends Document {
    role_id: string;
    permission: string;
    category: string;
}

const RolePermissionSchema: Schema = new Schema({
    role_id: { type: String, required: true, ref: 'Role' },
    permission: { type: String, required: true },
    category: { type: String, required: true },
});

// Index for uniqueness
RolePermissionSchema.index({ role_id: 1, permission: 1 }, { unique: true });

export const RolePermission = mongoose.model<IRolePermission>('RolePermission', RolePermissionSchema);

// --- User Roles ---
export interface IUserRole extends Document {
    user_id: string;
    role_id: string;
    effective_date: Date;
    notes?: string;
    assigned_at: Date;
}

const UserRoleSchema: Schema = new Schema({
    user_id: { type: String, required: true, ref: 'User' },
    role_id: { type: String, required: true, ref: 'Role' },
    effective_date: { type: Date, required: true },
    notes: { type: String },
    assigned_at: { type: Date, default: Date.now },
});

UserRoleSchema.index({ user_id: 1, role_id: 1 }, { unique: true });

export const UserRole = mongoose.model<IUserRole>('UserRole', UserRoleSchema);
