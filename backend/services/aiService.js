// =====================================================
// TGPCET ERP - GENERATIVE AI SERVICE
// Multiple-Condition Conversational Query
// =====================================================

const { GoogleGenAI } = require("@google/genai");


// =====================================================
// GEMINI CONFIGURATION
// =====================================================

if (!process.env.GEMINI_API_KEY) {

    console.warn(
        "WARNING: GEMINI_API_KEY is not configured."
    );

}


const ai = new GoogleGenAI({

    apiKey:
        process.env.GEMINI_API_KEY

});


const MODEL =
    process.env.GEMINI_MODEL ||
    "gemini-3.5-flash-lite";


// =====================================================
// ALLOWED INTENTS
// =====================================================

const allowedIntents = [

    "STUDENT_COUNT",

    "STUDENT_BY_RRN",

    "STUDENT_SEARCH",

    "UNKNOWN"

];


// =====================================================
// AI RESPONSE SCHEMA
// =====================================================

const intentSchema = {

    type: "object",

    properties: {

        intent: {

            type: "string",

            enum:
                allowedIntents

        },


        rrn: {

            type: "string",

            description:
                "Student RRN number if clearly mentioned. Otherwise empty string."

        },


        gender: {

            type: "string",

            enum: [

                "MALE",

                "FEMALE",

                "UNKNOWN"

            ],

            description:
                "Student gender filter."

        },


        department: {

            type: "string",

            description:
                "Department name if clearly mentioned. Otherwise empty string."

        },


        grade: {

            type: "string",

            enum: [

                "P",

                "F",

                "UNKNOWN"

            ],

            description:
                "P means passed. F means failed."

        },


        cgpaOperator: {

            type: "string",

            enum: [

                "GREATER_THAN",

                "GREATER_THAN_OR_EQUAL",

                "LESS_THAN",

                "LESS_THAN_OR_EQUAL",

                "EQUAL",

                "UNKNOWN"

            ]

        },


        cgpa: {

            type: "number",

            description:
                "CGPA number if mentioned. Return 0 if not mentioned."

        },


        eligibleForExam: {

            type: "string",

            enum: [

                "ELIGIBLE",

                "NOT_ELIGIBLE",

                "UNKNOWN"

            ]

        },


        attendanceCondition: {

            type: "string",

            enum: [

                "BELOW_75",

                "ABOVE_OR_EQUAL_75",

                "UNKNOWN"

            ]

        }

    },


    required: [

        "intent",

        "rrn",

        "gender",

        "department",

        "grade",

        "cgpaOperator",

        "cgpa",

        "eligibleForExam",

        "attendanceCondition"

    ]

};


// =====================================================
// UNKNOWN RESPONSE
// =====================================================

function unknownIntent() {

    return {

        intent:
            "UNKNOWN",

        rrn:
            "",

        gender:
            "UNKNOWN",

        department:
            "",

        grade:
            "UNKNOWN",

        cgpaOperator:
            "UNKNOWN",

        cgpa:
            0,

        eligibleForExam:
            "UNKNOWN",

        attendanceCondition:
            "UNKNOWN"

    };

}


// =====================================================
// DEPARTMENT NORMALIZATION
// =====================================================

function normalizeDepartment(
    department
) {

    if (!department) {

        return "";

    }


    const value =
        department
            .trim()
            .toLowerCase();


    const aliases = {

        "it":
            "Information Technology",

        "information technology":
            "Information Technology",

        "cse":
            "Computer Science",

        "computer science":
            "Computer Science",

        "mechanical":
            "Mechinecal",

        "mech":
            "Mechinecal",

        "mechinecal":
            "Mechinecal",

        "biotechnology":
            "Biotechnology",

        "biotech":
            "Biotechnology",

        "ece":
            "Electronic and Communication",

        "electronic and communication":
            "Electronic and Communication",

        "aeronautical":
            "Aeronotical",

        "aero":
            "Aeronotical",

        "data science":
            "Data Science",

        "ds":
            "Data Science",

        "artificial intelligence":
            "Artificial Inteligence",

        "ai":
            "Artificial Inteligence"

    };


    return (
        aliases[value] ||
        department.trim()
    );

}


// =====================================================
// UNDERSTAND QUERY
// =====================================================

async function understandQuery(
    userQuery
) {

    if (
        !userQuery ||
        !userQuery.trim()
    ) {

        return unknownIntent();

    }


    const prompt = `

You are the query-understanding AI
for a college ERP system.

Your job is ONLY to extract filters
from the user's natural-language question.

Do NOT answer the question.

Do NOT access MongoDB.

Do NOT create MongoDB queries.

Do NOT invent student data.

=================================================
SUPPORTED INTENTS
=================================================

STUDENT_COUNT

Use this only when the user asks:

- How many students are there?
- Total number of students
- Student strength
- Count of students

STUDENT_BY_RRN

Use this when the user asks about
one specific student using an RRN.

STUDENT_SEARCH

Use this for student filtering/search.

IMPORTANT:

Use STUDENT_SEARCH whenever the user
mentions ANY student filter such as:

- gender
- department
- grade
- CGPA
- CGPA comparison
- exam eligibility
- attendance
- RRN

Even when multiple filters are combined.

UNKNOWN

Use this when the request is outside
the student ERP data supported here.

=================================================
GENDER
=================================================

Female:

FEMALE

Male:

MALE

If not mentioned:

UNKNOWN

=================================================
DEPARTMENT
=================================================

Recognize these aliases:

IT =
Information Technology

CSE =
Computer Science

Mechanical =
Mechinecal

ECE =
Electronic and Communication

Aeronautical =
Aeronotical

Data Science =
Data Science

AI =
Artificial Inteligence

Return the actual normalized department
name when possible.

=================================================
GRADE
=================================================

Passed / Pass:

P

Failed / Fail:

F

If not mentioned:

UNKNOWN

=================================================
CGPA
=================================================

Examples:

CGPA above 8

operator =
GREATER_THAN

cgpa =
8

CGPA greater than 8

operator =
GREATER_THAN

cgpa =
8

CGPA 8 or above

operator =
GREATER_THAN_OR_EQUAL

cgpa =
8

CGPA below 6

operator =
LESS_THAN

cgpa =
6

CGPA less than or equal to 6

operator =
LESS_THAN_OR_EQUAL

cgpa =
6

CGPA 9

operator =
EQUAL

cgpa =
9

If no CGPA filter:

operator =
UNKNOWN

cgpa =
0

=================================================
EXAM ELIGIBILITY
=================================================

Eligible for exam:

ELIGIBLE

Not eligible:

NOT_ELIGIBLE

If not mentioned:

UNKNOWN

=================================================
ATTENDANCE
=================================================

Attendance below 75%:

BELOW_75

Attendance 75% or above:

ABOVE_OR_EQUAL_75

If not mentioned:

UNKNOWN

=================================================
RRN
=================================================

Extract the RRN exactly when present.

Example:

TBIT23001

=================================================
IMPORTANT RULE
=================================================

If the question contains multiple filters,
extract ALL of them.

Example:

"Show female IT students with CGPA above 8
and attendance below 75%"

must return:

gender = FEMALE

department = Information Technology

cgpaOperator = GREATER_THAN

cgpa = 8

attendanceCondition = BELOW_75

intent = STUDENT_SEARCH

=================================================
USER QUESTION
=================================================

${userQuery}

Return ONLY valid JSON matching the schema.

`;


    try {

        const response =
            await ai.interactions.create({

                model:
                    MODEL,

                input:
                    prompt,

                response_format: {

                    type:
                        "text",

                    mime_type:
                        "application/json",

                    schema:
                        intentSchema

                }

            });


        const result =
            JSON.parse(
                response.output_text
            );


        if (
            !allowedIntents.includes(
                result.intent
            )
        ) {

            return unknownIntent();

        }


        let intent =
            result.intent;


        const rrn =
            String(
                result.rrn || ""
            )
            .trim()
            .toUpperCase();


        const gender =
            (
                result.gender ||
                "UNKNOWN"
            )
            .toUpperCase();


        const department =
            normalizeDepartment(
                result.department
            );


        const grade =
            (
                result.grade ||
                "UNKNOWN"
            )
            .toUpperCase();


        const cgpaOperator =
            (
                result.cgpaOperator ||
                "UNKNOWN"
            )
            .toUpperCase();


        const cgpa =
            Number(
                result.cgpa
            ) || 0;


        const eligibleForExam =
            (
                result.eligibleForExam ||
                "UNKNOWN"
            )
            .toUpperCase();


        const attendanceCondition =
            (
                result.attendanceCondition ||
                "UNKNOWN"
            )
            .toUpperCase();


        // -------------------------------------------------
        // SAFETY / CONSISTENCY
        // -------------------------------------------------

        const hasFilter =

            Boolean(rrn) ||

            gender !== "UNKNOWN" ||

            Boolean(department) ||

            grade !== "UNKNOWN" ||

            (
                cgpa > 0 &&
                cgpaOperator !== "UNKNOWN"
            ) ||

            eligibleForExam !== "UNKNOWN" ||

            attendanceCondition !== "UNKNOWN";


        // If any student filter exists,
        // use STUDENT_SEARCH.

        if (
            intent !== "STUDENT_COUNT" &&
            hasFilter
        ) {

            intent =
                "STUDENT_SEARCH";

        }


        // If RRN is present, use specific
        // student search.

        if (
            rrn &&
            !(
                gender !== "UNKNOWN" ||
                department ||
                grade !== "UNKNOWN" ||
                cgpa > 0 ||
                eligibleForExam !== "UNKNOWN" ||
                attendanceCondition !== "UNKNOWN"
            )
        ) {

            intent =
                "STUDENT_BY_RRN";

        }


        return {

            intent,

            rrn,

            gender,

            department,

            grade,

            cgpaOperator,

            cgpa,

            eligibleForExam,

            attendanceCondition

        };

    }

    catch (error) {

        console.error(
            "Gemini AI Error:",
            error.message
        );


        return unknownIntent();

    }

}


// =====================================================
// EXPORT
// =====================================================

module.exports = {

    understandQuery

};