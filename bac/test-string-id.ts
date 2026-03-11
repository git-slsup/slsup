import mongoose, { Schema } from 'mongoose';

async function testStringId() {
    await mongoose.connect('mongodb://localhost:27017/test_id_db');
    await mongoose.connection.dropDatabase();

    const UserSchema = new Schema({
        _id: String,
        name: String
    });
    const User = mongoose.model('User', UserSchema);

    const ProfileSchema = new Schema({
        user: { type: String, ref: 'User' },
        bio: String
    });
    const Profile = mongoose.model('Profile', ProfileSchema);

    await User.create({ _id: 'U-123', name: 'Alice' });
    await Profile.create({ user: 'U-123', bio: 'Living the dream' });

    const populated = await Profile.findOne({ user: 'U-123' }).populate('user');
    console.log('Populated Profile:', JSON.stringify(populated, null, 2));

    await mongoose.disconnect();
}

testStringId();
