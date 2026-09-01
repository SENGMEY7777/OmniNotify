const profileModel = require("../../models/user/profileModel");
const cloudinary = require("../../configs/cloudinary");

const uploadAvatar = (file) => new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
        {
            folder: "omninotify/avatars",
            resource_type: "image",
        },
        (error, result) => error ? reject(error) : resolve(result)
    );
    stream.end(file.buffer);
});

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

const updateAvatar = async (userId, { file, avatarUrl }) => {
    const current = await profileModel.getProfile(userId);
    if (!current) {
        throw new Error("User not found");
    }

    let finalAvatarUrl = avatarUrl;
    if (file) {
        const uploaded = await uploadAvatar(file);
        finalAvatarUrl = uploaded.secure_url;
    }

    if (finalAvatarUrl === undefined) {
        throw new Error("Avatar file or avatar_url is required");
    }

    await profileModel.updateAvatar(userId, finalAvatarUrl);
    return profileModel.getProfile(userId);
};


const deleteAvatar = async (userId) => {
    const current = await profileModel.getProfile(userId);
    if (!current) {
        throw new Error("User not found");
    }

    if (!current.avatar_url) {
        throw new Error("Avatar does not exist");
    }

    await profileModel.updateAvatar(userId, null);
    return profileModel.getProfile(userId);
};

module.exports = {
    updateProfile,
    updateAvatar,
    deleteAvatar

};
