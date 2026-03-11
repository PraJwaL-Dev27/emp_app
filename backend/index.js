const express = require("express");
const mongoose=require("mongoose");
require("dotenv").config();

const app = express();
app.use(express.json());
const dns = require('dns').promises;   // or just require('dns') in older Node
dns.setServers(['8.8.8.8', '1.1.1.1']);   // to fix DNS refused block error

//connecting to MongoDB:-
mongoose.connect(process.env.MONGO_URI).then(function(){
    console.log("Connected to MongoDB :)");
}).catch(function(err){
    console.log("Error Connecting to database :( ",err);
});

// Employee Schema:-
const employeeSchema=new mongoose.Schema(
    {
        fullName:{ type:String, required:true },

        email:{type: String, required: true, unique: true,},

        phoneNumber: {type:String, required:true},

        department:{
            type:String,
            required: true,
            enum: ["HR", "IT", "Finance", "Marketing"],
        },

        designation:{ type:String, required:true},

        salary:{
            type: Number,
            required:true,
            min:0,
        },

        dateOfJoining: {type:Date, required:true},

        employmentType:{
            type:String,
            enum:["Full-time", "Part-time", "Contract"],
            required:true,
        },

        status:{
            type:String,
            enum:["Active", "Inactive"],
            default:"Active",
        },
    },
    {timestamps: true}
);
const Employee = mongoose.model("Employee", employeeSchema);

// creating employee:-
app.post("/employees", async (req, res) => {
  try {
    const employee = await Employee.create(req.body);
    res.status(201).json(employee);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// GET All Employees
app.get("/employees", async (req, res) => {
  try {
    const employees = await Employee.find();
    res.status(200).json(employees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET Employee by ID
app.get("/employees/:id", async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);

    if (!employee)
      return res.status(404).json({ message: "Employee not found" });

    res.status(200).json(employee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// UPDATE Employee
app.put("/employees/:id", async (req, res) => {
  try {
    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!employee)
      return res.status(404).json({ message: "Employee not found" });

    res.status(200).json(employee);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE Employee
app.delete("/employees/:id", async (req, res) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);

    if (!employee)
      return res.status(404).json({ message: "Employee not found" });

    res.status(200).json({ message: "Employee deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// SEARCH Employee
app.get("/employees/search", async (req, res) => {
  try {
    const { name, department } = req.query;

    let query = {};

    if (name) {
      query.fullName = { $regex: name, $options: "i" };
    }

    if (department) {
      query.department = department;
    }

    const employees = await Employee.find(query);

    res.status(200).json(employees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

//Server Running port:
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});