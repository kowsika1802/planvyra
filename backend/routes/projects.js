const express = require("express");
const Project = require("../models/Project");
const User = require("../models/User");
const auth = require("../middleware/auth");

const router = express.Router();
router.use(auth);

const fail = (res, status, message) => res.status(status).json({ message });

// Run a route and catch errors in one place
const handle = (fn) => async (req, res) => {
    try {
        await fn(req, res);
    } catch (error) {
        console.error("PROJECT ERROR:", error.message);
        fail(res, 400, "Request failed");
    }
};

const withPeople = (project) =>
    project.populate([
        { path: "leader", select: "name email" },
        { path: "members", select: "name email" }
    ]);

// Find the project only if the logged-in user is its leader
const asLeader = (fn) =>
    handle(async (req, res) => {
        const project = await Project.findOne({ _id: req.params.id, leader: req.user.id });
        if (!project) return fail(res, 403, "Only the project leader can do this");
        await fn(req, res, project);
    });

const saveAndSend = async (res, project) => {
    await project.save();
    res.json(await withPeople(project));
};

// My projects (as leader or member)
router.get("/", handle(async (req, res) => {
    const projects = await Project.find({
        $or: [{ leader: req.user.id }, { members: req.user.id }]
    })
        .populate("leader", "name email")
        .populate("members", "name email")
        .sort({ createdAt: -1 });

    res.json(projects);
}));

// Create a project (the creator becomes the leader)
router.post("/", handle(async (req, res) => {
    const { name, description } = req.body;
    if (!name?.trim()) return fail(res, 400, "Project name is required");

    const project = await Project.create({ name, description, leader: req.user.id });
    res.status(201).json(await withPeople(project));
}));

// Invitations sent to my email
router.get("/invitations", handle(async (req, res) => {
    const user = await User.findById(req.user.id);
    const projects = await Project.find({ "invitations.email": user.email.toLowerCase() })
        .select("name description");

    res.json(projects);
}));

// Accept an invitation
router.post("/:id/accept", handle(async (req, res) => {
    const user = await User.findById(req.user.id);
    const email = user.email.toLowerCase();
    const project = await Project.findOne({ _id: req.params.id, "invitations.email": email });
    if (!project) return fail(res, 404, "Invitation not found");

    project.invitations = project.invitations.filter((i) => i.email !== email);
    project.members.addToSet(user._id);
    await saveAndSend(res, project);
}));

// Edit details, complete or reopen
router.patch("/:id", asLeader(async (req, res, project) => {
    const { name, description, completed } = req.body;

    if (name !== undefined) project.name = name;
    if (description !== undefined) project.description = description;
    if (completed !== undefined) project.completed = completed;

    await saveAndSend(res, project);
}));

// Invite a member
router.post("/:id/invitations", asLeader(async (req, res, project) => {
    const name = req.body.name?.trim();
    const email = req.body.email?.trim().toLowerCase();
    if (!name || !email) return fail(res, 400, "Name and email are required");

    await withPeople(project);
    const taken = [project.leader, ...project.members, ...project.invitations]
        .some((person) => person.email.toLowerCase() === email);
    if (taken) return fail(res, 400, "Already a member or invited");

    project.invitations.push({ name, email });
    await saveAndSend(res, project);
}));

// Cancel an invitation
router.delete("/:id/invitations/:invitationId", asLeader(async (req, res, project) => {
    project.invitations.pull({ _id: req.params.invitationId });
    await saveAndSend(res, project);
}));

// Remove a member
router.delete("/:id/members/:userId", asLeader(async (req, res, project) => {
    project.members.pull(req.params.userId);
    await saveAndSend(res, project);
}));

module.exports = router;