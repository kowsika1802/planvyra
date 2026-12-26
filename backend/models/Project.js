const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        description: { type: String, default: "", trim: true },
        completed: { type: Boolean, default: false },
        leader: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
        invitations: [
            {
                name: { type: String, required: true, trim: true },
                email: { type: String, required: true, trim: true, lowercase: true }
            }
        ]
    },
    { timestamps: true }
);

module.exports = mongoose.model("Project", projectSchema);