// ======================================================
// DISPLAY STUDENTS - CORRECT VERSION
// ======================================================

function displayStudents(students, data) {

    console.log("Students received:", students);

    // --------------------------------------------------
    // Find result container
    // --------------------------------------------------

    let container =
        document.getElementById("queryResults") ||
        document.getElementById("results") ||
        document.getElementById("studentResults");

    // --------------------------------------------------
    // Create container if missing
    // --------------------------------------------------

    if (!container) {

        container = document.createElement("div");

        container.id = "queryResults";

        document.body.appendChild(container);
    }

    // --------------------------------------------------
    // Check results
    // --------------------------------------------------

    if (!Array.isArray(students) || students.length === 0) {

        container.innerHTML = `
            <div class="no-results">
                <h3>No Students Found</h3>
                <p>No students matched your query.</p>
            </div>
        `;

        return;
    }

    // --------------------------------------------------
    // Build table
    // --------------------------------------------------

    let html = `

        <div class="results-header">

            <div>
                <h3>ERP Query Results</h3>

                <p>
                    Total Records:
                    <strong>${students.length}</strong>
                </p>
            </div>

        </div>

        <div class="table-container">

            <table class="student-results-table">

                <thead>

                    <tr>

                        <th>#</th>

                        <th>Student Name</th>

                        <th>RRN</th>

                        <th>Gender</th>

                        <th>Department</th>

                        <th>CGPA</th>

                        <th>Present</th>

                        <th>Absent</th>

                        <th>Attendance</th>

                        <th>Grade</th>

                        <th>Exam Eligibility</th>

                    </tr>

                </thead>

                <tbody>
    `;

    // --------------------------------------------------
    // Loop through students
    // --------------------------------------------------

    students.forEach(function (student, index) {

        // ==================================================
        // CORRECT STUDENT NAME
        // ==================================================

        let studentName = "-";

        // First priority: fullName
        if (
            student.fullName &&
            String(student.fullName).trim() !== ""
        ) {

            studentName =
                String(student.fullName).trim();

        }

        // Second priority: first + middle + last
        else {

            const nameParts = [

                student.firstName,

                student.middleName,

                student.lastName

            ]
                .filter(
                    value =>
                        value !== undefined &&
                        value !== null &&
                        String(value).trim() !== ""
                )
                .map(
                    value =>
                        String(value).trim()
                );

            if (nameParts.length > 0) {

                studentName =
                    nameParts.join(" ");

            }

        }

        // Third priority: name
        if (
            studentName === "-" &&
            student.name
        ) {

            studentName =
                String(student.name).trim();

        }

        // Fourth priority: studentName
        if (
            studentName === "-" &&
            student.studentName
        ) {

            studentName =
                String(student.studentName).trim();

        }


        // ==================================================
        // RRN
        // ==================================================

        const rrn =
            student.rrn ||
            student.RRN ||
            student.rollNo ||
            student.rollNumber ||
            "-";


        // ==================================================
        // GENDER
        // ==================================================

        const gender =
            student.gender ||
            student.Gender ||
            "-";


        // ==================================================
        // DEPARTMENT
        // ==================================================

        const department =
            student.department ||
            student.Department ||
            student.dept ||
            "-";


        // ==================================================
        // CGPA
        // ==================================================

        const cgpa =
            student.cgpa ??
            student.CGPA ??
            student.cgpaValue ??
            "-";


        // ==================================================
        // PRESENT
        // ==================================================

        const present =
            student.present ??
            student.presentDays ??
            student.presentCount ??
            "-";


        // ==================================================
        // ABSENT
        // ==================================================

        const absent =
            student.absent ??
            student.absentDays ??
            student.absentCount ??
            "-";


        // ==================================================
        // ATTENDANCE
        // ==================================================

        let attendance =
            student.attendance ??
            student.attendancePercentage ??
            student.attendancePercent ??
            student.Attendance ??
            "-";


        // Avoid double %
        let attendanceDisplay = "-";

        if (
            attendance !== "-" &&
            attendance !== null &&
            attendance !== undefined
        ) {

            attendanceDisplay =
                String(attendance).includes("%")
                    ? String(attendance)
                    : `${attendance}%`;

        }


        // ==================================================
        // GRADE
        // ==================================================

        const grade =
            student.grade ||
            student.Grade ||
            "-";


        // ==================================================
        // EXAM ELIGIBILITY
        // ==================================================

        const examEligibility =
            student.examEligibility ||
            student.examEligible ||
            student.examStatus ||
            student.eligibility ||
            student.exam ||
            "-";


        // ==================================================
        // ADD ROW
        // ==================================================

        html += `

            <tr>

                <td>
                    ${index + 1}
                </td>

                <td class="student-name">

                    ${escapeHTML(studentName)}

                </td>

                <td>
                    ${escapeHTML(rrn)}
                </td>

                <td>
                    ${escapeHTML(gender)}
                </td>

                <td>
                    ${escapeHTML(department)}
                </td>

                <td>
                    ${escapeHTML(cgpa)}
                </td>

                <td>
                    ${escapeHTML(present)}
                </td>

                <td>
                    ${escapeHTML(absent)}
                </td>

                <td>
                    ${escapeHTML(attendanceDisplay)}
                </td>

                <td>
                    ${escapeHTML(grade)}
                </td>

                <td>
                    ${escapeHTML(examEligibility)}
                </td>

            </tr>

        `;

    });


    // --------------------------------------------------
    // Close table
    // --------------------------------------------------

    html += `

                </tbody>

            </table>

        </div>

    `;


    // --------------------------------------------------
    // Display
    // --------------------------------------------------

    container.innerHTML = html;

}