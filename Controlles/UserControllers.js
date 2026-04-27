const User = require('../Models/UserModel'); 
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const { OAuth2Client } = require('google-auth-library');
let EmailOtp;

const getGoogleClient = () => {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) {
        throw new Error('GOOGLE_CLIENT_ID is not configured in backend env');
    }
    return new OAuth2Client(clientId);
};

const getEmailOtpModel = () => {
    if (!EmailOtp) {
        // Loaded lazily so the app can start even if OTP model is not present/used.
        // OTP endpoints will throw a clear error if the model file is missing.
        // eslint-disable-next-line global-require
        EmailOtp = require('../Models/EmailOtpModel');
    }
    return EmailOtp;
};

const getAllUsers = async (req, res, next) => {

    let Users;
    try {
        Users = await User.find();
    } catch (error) {
        console.log(error);
    }
    if (!Users) {
        return res.status(404).json({ message: "No Users found" });
    }

    //Displaay all Users

    return res.status(200).json({ Users });
};  
//Data insert

const addUsers = async (req, res, next) => {

    const { name, username, email, userType, password } = req.body;
    const resolvedName = name || username;

    if (!resolvedName || !email || !password) {
        return res.status(400).json({ message: "name/username, email and password are required" });
    }

    let Users;
    try {
        const existing = await User.findOne({ email });
        if (existing) {
            return res.status(409).json({ message: "Email already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        Users = new User({
            name: resolvedName,
            email,
            userType,
            password: hashedPassword
        });
        await Users.save();
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Unable To Add" });
    }

    return res.status(201).json({ Users });
}

//Get by Id

const getById = async (req, res, next) => {

    const id = req.params.id;

    let Users;

    try{
        Users=await User.findById(id);
    }
    catch(err){
        console.log(err);
    }
    if (!Users) {
        return res.status(404).json({ message: "Unable To Add" });
    }
    return res.status(200).json({ Users });
}

const loginUser = async (req, res, next) => {
    const { email, username, password } = req.body;
    const identifier = email || username;

    if (!identifier || !password) {
        return res.status(400).json({ message: "username/email and password are required" });
    }

    try {
        const query = identifier.includes('@')
            ? { email: identifier }
            : { name: identifier };

        const user = await User.findOne(query);
        if (!user) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        if (!user.password) {
            return res.status(401).json({ message: 'This account uses Google Sign-In. Please sign in with Google.' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const safeUser = user.toObject();
        delete safeUser.password;

        return res.status(200).json({ user: safeUser });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Login failed" });
    }
}

const googleLoginUser = async (req, res, next) => {
    try {
        const { credential, userType } = req.body;
        if (!credential) {
            return res.status(400).json({ message: 'Google credential is required' });
        }

        const client = getGoogleClient();
        const ticket = await client.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID,
        });

        const payload = ticket.getPayload();
        const email = String(payload?.email || '').trim().toLowerCase();
        const name = String(payload?.name || '').trim() || 'User';
        const sub = String(payload?.sub || '').trim();

        if (!email || !sub) {
            return res.status(400).json({ message: 'Invalid Google token payload' });
        }

        let user = await User.findOne({ email });

        if (!user) {
            const allowedPublicRoles = new Set(['student', 'landlord']);
            const resolvedUserType = allowedPublicRoles.has(String(userType)) ? String(userType) : 'student';
            user = new User({
                name,
                email,
                authProvider: 'google',
                googleSub: sub,
                userType: resolvedUserType,
                password: '',
            });
            await user.save();
        } else {
            const needsUpdate = user.authProvider !== 'google' || user.googleSub !== sub;
            if (needsUpdate) {
                user.authProvider = 'google';
                user.googleSub = sub;
                if (!user.name && name) user.name = name;
                await user.save();
            }
        }

        const safeUser = user.toObject();
        delete safeUser.password;
        return res.status(200).json({ user: safeUser });
    } catch (error) {
        console.log(error);
        const message = String(error?.message || '').includes('GOOGLE_CLIENT_ID')
            ? 'Google Sign-In is not configured on the server'
            : 'Google Sign-In failed';
        return res.status(500).json({ message });
    }
};

//Update User details
const updateUser = async (req, res, next) => {
    const id = req.params.id;
    const { name, email, currentPassword, password } = req.body;

    try {
        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // If a new password is provided, verify the current password first
        if (password) {
            if (!currentPassword) {
                return res.status(400).json({ message: 'Current password is required to set a new password' });
            }
            const isMatch = await bcrypt.compare(currentPassword, user.password);
            if (!isMatch) {
                return res.status(401).json({ message: 'Current password is incorrect' });
            }
            user.password = await bcrypt.hash(password, 10);
        }

        if (name) user.name = name;
        if (email) user.email = email;

        const updatedUser = await user.save();
        const safeUser = updatedUser.toObject();
        delete safeUser.password;

        return res.status(200).json({ Users: safeUser });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: 'Unable to update profile' });
    }
}
//Delete User details
const deleteUser=async(req,res,next)=>{
    const id=req.params.id;

    let Users;
    try{
        Users=await User.findByIdAndDelete(id);
    }
    catch(err){
        console.log(err);
    }
    if (!Users) {
        return res.status(404).json({ message: "Unable To Update" });
    }
    return res.status(200).json({ Users });
}

exports.getAllUsers = getAllUsers;  
exports.addUsers = addUsers;
exports.getById = getById;
exports.updateUser = updateUser;
exports.deleteUser = deleteUser;
exports.loginUser = loginUser;
exports.googleLoginUser = googleLoginUser;

const buildMailer = () => {
    const host = process.env.SMTP_HOST;
    const port = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : undefined;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    if (!host || !port || !user || !pass) {
        throw new Error('SMTP is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS');
    }

    return nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
    });
};

const generateOtp = () => {
    return String(Math.floor(100000 + Math.random() * 900000));
};

const hashOtp = (otp) => {
    return crypto.createHash('sha256').update(String(otp)).digest('hex');
};

const isLocked = (otpDoc) => {
    if (!otpDoc?.lockedUntil) return false;
    return otpDoc.lockedUntil.getTime() > Date.now();
};

const normalizeEmail = (email) => String(email || '').trim().toLowerCase();

const requestRegisterOtp = async (req, res, next) => {
    const { name, username, email, userType, password } = req.body;
    const resolvedName = name || username;
    const normalizedEmail = normalizeEmail(email);

    if (!resolvedName || !normalizedEmail || !password) {
        return res.status(400).json({ message: 'name/username, email and password are required' });
    }

    try {
        const existing = await User.findOne({ email: normalizedEmail });
        if (existing) {
            return res.status(409).json({ message: 'Email already exists' });
        }

        const now = Date.now();
        const otpExpiresMinutes = process.env.OTP_EXPIRES_MINUTES ? Number(process.env.OTP_EXPIRES_MINUTES) : 10;
        const resendCooldownSeconds = process.env.OTP_RESEND_COOLDOWN_SECONDS ? Number(process.env.OTP_RESEND_COOLDOWN_SECONDS) : 60;
        const maxSendCount = process.env.OTP_MAX_SEND_COUNT ? Number(process.env.OTP_MAX_SEND_COUNT) : 5;

        const EmailOtpModel = getEmailOtpModel();
        let otpDoc = await EmailOtpModel.findOne({ email: normalizedEmail });
        if (otpDoc && isLocked(otpDoc)) {
            return res.status(429).json({ message: 'Too many attempts. Please try again later.' });
        }

        if (otpDoc?.lastSentAt) {
            const secondsSinceLast = (now - otpDoc.lastSentAt.getTime()) / 1000;
            if (secondsSinceLast < resendCooldownSeconds) {
                return res.status(429).json({ message: `Please wait ${Math.ceil(resendCooldownSeconds - secondsSinceLast)}s before requesting a new OTP` });
            }
        }

        if (otpDoc && otpDoc.sendCount >= maxSendCount) {
            return res.status(429).json({ message: 'OTP request limit reached. Please try again later.' });
        }

        const otp = generateOtp();
        const otpHash = hashOtp(otp);
        const passwordHash = await bcrypt.hash(password, 10);
        const expiresAt = new Date(now + otpExpiresMinutes * 60 * 1000);

        if (!otpDoc) {
            otpDoc = new EmailOtpModel({
                email: normalizedEmail,
                otpHash,
                expiresAt,
                name: resolvedName,
                userType,
                passwordHash,
                sendCount: 1,
                lastSentAt: new Date(now),
                verifyAttempts: 0,
                lockedUntil: null,
            });
        } else {
            otpDoc.otpHash = otpHash;
            otpDoc.expiresAt = expiresAt;
            otpDoc.name = resolvedName;
            otpDoc.userType = userType;
            otpDoc.passwordHash = passwordHash;
            otpDoc.sendCount = (otpDoc.sendCount || 0) + 1;
            otpDoc.lastSentAt = new Date(now);
            otpDoc.verifyAttempts = 0;
            otpDoc.lockedUntil = null;
        }

        await otpDoc.save();

        const transporter = buildMailer();
        const from = process.env.MAIL_FROM || process.env.SMTP_USER;

        await transporter.sendMail({
            from,
            to: normalizedEmail,
            subject: 'Your OTP for registration',
            text: `Your OTP is: ${otp}. It will expire in ${otpExpiresMinutes} minutes.`,
        });

        return res.status(200).json({ message: 'OTP sent to email', email: normalizedEmail });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: 'Unable to send OTP' });
    }
};

const verifyRegisterOtp = async (req, res, next) => {
    const { email, otp } = req.body;
    const normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail || !otp) {
        return res.status(400).json({ message: 'email and otp are required' });
    }

    try {
        const otpDoc = await EmailOtp.findOne({ email: normalizedEmail });
        if (!otpDoc) {
            return res.status(400).json({ message: 'OTP not found or expired. Please request a new OTP.' });
        }

        if (isLocked(otpDoc)) {
            return res.status(429).json({ message: 'Too many attempts. Please try again later.' });
        }

        if (otpDoc.expiresAt.getTime() <= Date.now()) {
            await EmailOtp.deleteOne({ _id: otpDoc._id });
            return res.status(400).json({ message: 'OTP expired. Please request a new OTP.' });
        }

        const maxVerifyAttempts = process.env.OTP_MAX_VERIFY_ATTEMPTS ? Number(process.env.OTP_MAX_VERIFY_ATTEMPTS) : 5;
        const lockMinutes = process.env.OTP_LOCK_MINUTES ? Number(process.env.OTP_LOCK_MINUTES) : 15;

        const submittedHash = hashOtp(otp);
        if (submittedHash !== otpDoc.otpHash) {
            otpDoc.verifyAttempts = (otpDoc.verifyAttempts || 0) + 1;
            if (otpDoc.verifyAttempts >= maxVerifyAttempts) {
                otpDoc.lockedUntil = new Date(Date.now() + lockMinutes * 60 * 1000);
            }
            await otpDoc.save();
            return res.status(401).json({ message: 'Invalid OTP' });
        }

        const existing = await User.findOne({ email: normalizedEmail });
        if (existing) {
            await EmailOtp.deleteOne({ _id: otpDoc._id });
            return res.status(409).json({ message: 'Email already exists' });
        }

        const user = new User({
            name: otpDoc.name,
            email: normalizedEmail,
            userType: otpDoc.userType,
            password: otpDoc.passwordHash,
        });
        await user.save();

        await EmailOtp.deleteOne({ _id: otpDoc._id });

        const safeUser = user.toObject();
        delete safeUser.password;
        return res.status(201).json({ message: 'User registered successfully', user: safeUser });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: 'OTP verification failed' });
    }
};

exports.requestRegisterOtp = requestRegisterOtp;
exports.verifyRegisterOtp = verifyRegisterOtp;
