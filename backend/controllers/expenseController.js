import expenseModel from "../models/expenseModel.js";
import getDateRange from "../utils/dateFilter.js";
import XLSX from "xlsx"

export async function addExpense(req, res) {
    const userId = req.user._id
    const { description, amount, category, date } = req.body

    try {
        if (!description || !amount || !category || !date) return res.status(400).json({
            success: false,
            message: "All fields are required"
        })

        const newExpense = new expenseModel({
            userId,
            description,
            amount,
            category,
            date: new Date(date)
        })

        await newExpense.save();
        res.status(201).json({
            success: true,
            message: "Expense added successfully"
        })
    }


    catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })

    }
}


// TO get all the expense 

export async function getAllExpense(req, res) {
    const userId = req.user._id

    try {
        const expense = await expenseModel.find({ userId }).sort({ date: -1 })
        res.json(expense)

    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}

// to update the expense

export async function updateExpense(req, res) {
    const { id } = req.params

    const userId = req.user._id

    const { description, amount } = req.body

    try {
        const updateExpense = await expenseModel.findOneAndUpdate({
            _id: id, userId
        }, { description, amount }, { new: true })

        if (!updateExpense) return res.status(404).json({ success: false, message: "Income not found" })

        res.status(202).json({ success: true, message: "Expense updated successfully", data: updateExpense })

    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })


    }
}

// To delete expense 

export async function deleteExpense(req, res) {
    try {

        const expense = await expenseModel.findByIdAndDelete({ _id: req.params.id })

        if (!expense) res.status(404).json({ success: false, message: "Expense Not found" })

        return res.json({ success: true, message: "expense deleted successfully" })

    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })

    }
}


// Download excel for expense

export async function downloadExpenseExcel(req, res) {
    const userId = req.user._id

    try {

        const expense = await expenseModel.find({ userId }).sort({ date: -1 })
        const plainData = expense.map((exp) => ({
            Description: exp.description,
            Amount: exp.amount,
            Category: exp.category,
            Date: new Date(exp.date).toLocaleDateString()
        }))

        const worksheet = XLSX.utils.json_to_sheet(plainData)

        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(workbook, worksheet, "expenseModel")

        XLSX.writeFile(workbook, "expense_details.xlsx")
        res.download("expense_details.xlsx")

    } catch (error) {

        console.log(error)
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })

    }


}


// To get overview of expense


export async function getExpenseOverview(req, res) {
    try {
        const userId = req.user._id
        const { range = "monthly" } = req.query

        const { start, end } = getDateRange(range)

        const expense= await expenseModel.find({
            userId,
            date: { $gt: start, $lt: end },
        }).sort({ date: -1 })



        const totalExpense = expense.reduce((acc, cur) => acc + cur.amount, 0);
        const averageExpense = expense.length > 0 ? totalExpense / expense.length : 0;
        const numberOfTransactions = expense.length;

        const recentTransactions = expense.slice(0, 9);

        res.json({
            success: true,
            data: {
                totalExpense,
                averageExpense,
                numberOfTransactions,
                recentTransactions,
                range,
            }
        })

    }
    catch (error) {

        console.log(error)
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })

    }


}