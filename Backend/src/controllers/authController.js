import User from "../model/User.js";
import generateToken from "../utils/generateToken.js";

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res) => {
  try {
    const { role } = req.body;

    if (!role) {
      return res.status(400).json({ success: false, message: "Role is required" });
    }

    // Build user data based on role
    let userData = {
      name: req.body.name,
      email: req.body.email,
      password: req.body.password,
      role,
    };

    if (role === "donor") {
      userData = { ...userData };
    }

    if (role === "organisation") {
      // Use contactPerson or orgName as the account name if name not supplied
      userData = {
        ...userData,
        name: req.body.name || req.body.contactPerson || req.body.orgName,
        orgName: req.body.orgName,
        registrationNo: req.body.registrationNo,
        contactPerson: req.body.contactPerson,
        verificationStatus: "pending",
        isVerified: false,
      };
    }

    if (role === "volunteer") {
      userData = {
        ...userData,
        district: req.body.district,
        skills: req.body.skills || [],
        availability: req.body.availability || [],
      };
    }

    if (role === "admin") {
      // Use email as name fallback if not provided
      userData = {
        ...userData,
        name: req.body.name || req.body.email,
        accessCode: req.body.accessCode,
      };
    }

    const existingUser = await User.findOne({ email: userData.email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "Email already registered" });
    }

    const user = await User.create(userData);
    const token = generateToken(res, user._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        verificationStatus: user.verificationStatus,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: "Account is deactivated" });
    }

    const token = generateToken(res, user._id);

    res.json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        verificationStatus: user.verificationStatus,
        orgName: user.orgName,
        district: user.district,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
export const logout = (req, res) => {
  res.cookie("jwt", "", {
    httpOnly: true,
    expires: new Date(0),
  });
  res.json({ success: true, message: "Logged out successfully" });
};

// @desc    Get current logged-in user
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
