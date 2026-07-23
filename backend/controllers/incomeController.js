import incomeModel from "../models/incomeModel.js";
import XLSX from "xlsx"
import getDateRange from "../utils/dateFilter.js";

export async function addIncome(req, res) {
    const userId = req.user._id
    const { description, amount, category, date } = req.body

    try {
        if (!description || !amount || !category || !date) return res.status(400).json({
            success: false,
            message: "All fields are required"
        })

        const newIncome = new incomeModel({
            userId,
            description,
            amount,
            category,
            date: new Date(date)
        })

        await newIncome.save();
        res.status(201).json({
            success: true,
            message: "income added successfully"
        })

    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}


//to get income 


export async function getAllIncome(req, res) {
    const userId = req.user._id

    try {
        const income = await incomeModel.find({ userId }).sort({ date: -1 })
        res.json(income)

    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}


// update an income


export async function updateIncome(req, res) {
    const { id } = req.params

    const userId = req.user._id

    const { description, amount } = req.body

    try {
        const updatedIncome = await incomeModel.findOneAndUpdate({
            _id: id, userId
        }, { description, amount }, { new: true })

        if (!updateIncome) return res.status(404).json({ success: false, message: "Income not found" })

        res.status(202).json({ success: true, message: "income updated successfully", data: updateIncome })

    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })


    }
}


// To delete income 


export async function deleteIncome(req, res) {
    try {

        const income = await incomeModel.findByIdAndDelete({ _id: req.params.id })

        if (!income) res.status(404).json({ success: false, message: "Income Not found" })

        return res.json({ success: true, message: "income deleted successfully" })

    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })

    }
}


//To download in xl 


export async function downloadIncomeExcel(req, res) {
    const userId = req.user._id

    try {

        const income = await incomeModel.find({ userId }).sort({ date: -1 })
        const plainData = income.map((inc) => ({
            Description: inc.description,
            Amount: inc.amount,
            Category: inc.category,
            Date: new Date(inc.date).toLocaleDateString()
        }))

        const worksheet = XLSX.utils.json_to_sheet(plainData)

        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(workbook, worksheet, "incomeModel")

        XLSX.writeFile(workbook, "income_details.xlsx")
        res.download("income_details.xlsx")

    } catch (error) {

        console.log(error)
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })

    }
}


// TO get income overview 


export async function getIncomeOverview(req, res) {
    try {
        const userId = req.user._id
        const { range = "monthly" } = req.query

        const { start, end } = getDateRange(range)

        const incomes = await incomeModel.find({
            userId,
            date: { $gt: start, $lt: end },
        }).sort({ date: -1 })



        const totalIncome = incomes.reduce((acc, cur) => acc + cur.amount, 0);
        const averageIncome = incomes.length > 0 ? totalIncome / incomes.length : 0;
        const numberOfTransactions = incomes.length;

        const recentTransactions = incomes.slice(0, 9);

        res.json({
            success: true,
            data: {
                totalIncome,
                averageIncome,
                numberOfTransactions,
                recentTransactions,
                range,
            }
        })

    }
    catch (err) {

        console.log(error)
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
        
    }
}