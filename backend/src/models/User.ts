import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../db/database';
import type { Riddle } from './Riddle';
import type { Attempt } from './Attempt';

export interface UserAttributes {
  id: number;
  username: string;
  email: string;
  password_hash: string;
  first_name?: string | null;
  last_name?: string | null;
  bio?: string | null;
  avatar_url?: string | null;
  created_at?: Date;
}

export interface UserCreationAttributes
  extends Optional<UserAttributes, 'id' | 'first_name' | 'last_name' | 'bio' | 'avatar_url' | 'created_at'> {}

export class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  public declare id: number;
  public declare username: string;
  public declare email: string;
  public declare password_hash: string;
  public declare first_name: string | null;
  public declare last_name: string | null;
  public declare bio: string | null;
  public declare avatar_url: string | null;
  public readonly declare created_at: Date;

  public declare riddles?: Riddle[];
  public declare attempts?: Attempt[];
}

User.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  username: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      len: [3, 50]
    }
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  password_hash: {
    type: DataTypes.STRING,
    allowNull: false
  },
  first_name: {
    type: DataTypes.STRING(50),
    allowNull: true,
    defaultValue: null
  },
  last_name: {
    type: DataTypes.STRING(50),
    allowNull: true,
    defaultValue: null
  },
  bio: {
    type: DataTypes.STRING(280),
    allowNull: true,
    defaultValue: null
  },
  avatar_url: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: null
  }
}, {
  sequelize,
  tableName: 'users',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false
});

export default User;
