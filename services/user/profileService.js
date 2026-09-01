const profileModel = require("../../models/user/profileModel");

const updateProfile = async (userId, body) => {
    const current = await profileModel.getProfile(userId);
    if (!current) {
        throw new Error("User not found");
    }

    const fullName = body.full_name ?? current.full_name;
    const email = body.email ?? current.email;
    const phoneNumber = body.phone_number ?? current.phone_number;
    const gender = body.gender ?? current.gender;

    if (await profileModel.findUserByEmail(email, userId)) {
        throw new Error("Email already exists");
    }

    if (await profileModel.findUserByPhone(phoneNumber, userId)) {
        throw new Error("Phone number already exists");
    }

    await profileModel.updateProfile({ userId, fullName, email, phoneNumber, gender });
    return profileModel.getProfile(userId);
};

module.exports = {
    updateProfile
};
