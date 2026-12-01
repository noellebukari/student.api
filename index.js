const express = require('express')
const pool = require('./db')
//const multer = require('multer')
const app = express()

const PORT = 3003;
const cors= require('cors');

app.use(cors());
app.use(express.json())

app.post('/api/students', async (req,res) =>{
    const {name, email, studentId, course, mealPlan} = req.body;

    if(!name || !email || !studentId|| !course|| !mealPlan ){
        return res.status(400).json ({
            error: "All the fields are required!"
        })
    }
    try {
        const result = await pool.query(
            `INSERT INTO students (name, email, studentid, course, mealplan)
             VALUES ($1, $2, $3, $4, $5)
              RETURNING id, name, email, studentid AS student_id, course, mealplan AS meal_plan;`,
              [name, email, studentId, course, mealPlan]
            );
        
        }catch(error){
            if (error==='23505'){ 
                return res.status(409).json({
                    error:"Email or StudentId already exists"
                });
            }
            console.error('Error registering student:', error);
            return res.status(500).json({error:"Internal server error"});
        }
    });

 

app.get('/api/students', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                name,
                email ,
                studentid AS student_id,
                course ,
                mealplan AS meal_plan
            FROM students
        `);
        res.status(200).json({ students: result.rows });
    } catch (error) {
        console.error('error:', error);
        res.status(500).json({ error: 'Internal server error' })
    }
});

app.put('/api/students/:studentId', async (req, res) => {
    const { studentId } = req.params;
    const { name, email, course, mealPlan } = req.body;
    try {
        const result = await pool.query(
            'UPDATE students SET name = $1, email = $2, course = $3, mealplan = $4 WHERE studentid = $5 RETURNING *;',
            [name, email, course, mealPlan, studentId]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }
        res.status(200).json({
            message: 'Student information updated successfully',
            student: result.rows[0]
        });
    } catch (error) {
        console.error('Error updating student information:', error);
        res.status(500).json({ error: 'Internal server error' });
    }   

});

app.delete('/api/students/:studentId', async (req, res) => {
    const { studentId } = req.params;
    try {
        const result = await pool.query(
            'DELETE FROM students WHERE studentid = $1 RETURNING *;',
            [studentId]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }
        res.status(200).json({
            message: 'Student deleted successfully',
            student: result.rows[0]
        });
    } catch (error) {
        console.error('Error deleting student:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

  app.listen(PORT, () =>(
    console.log(`Server is running on http://localhost:${PORT}`)
))
