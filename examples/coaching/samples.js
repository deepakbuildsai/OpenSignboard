// Example content, so a new site is never empty. The owner replaces or removes it in the admin.
// Courses, fees, times and people here are invented.
export default {
  teachers: [
    { title: 'Sample teacher for maths', order: 1, subject: 'Maths, class 8 to 12', languages: 'English, Hindi', image: { file: 'maths.svg', alt: 'Curve drawn on a green board' }, summary: 'Example text. Write how this person teaches, and only training and experience that is real.' },
    { title: 'Sample teacher for science', order: 2, subject: 'Physics and chemistry', languages: 'English, Marathi', image: { file: 'science.svg', alt: 'Flask and test tubes on a table' }, summary: 'Example text. One detail that students like is worth more than a long list of titles.' },
    { title: 'Sample teacher for English', order: 3, subject: 'Spoken and written English', languages: 'English, Hindi', image: { file: 'books.svg', alt: 'Stack of books with an apple on top' }, summary: 'Example text. A real, friendly photo helps parents and students to feel safe.' },
  ],
  courses: [
    { title: 'Class 10 maths', order: 1, featured: true, forWhom: 'Class 10', days: 'Monday, Wednesday, Friday', time: '5 to 6.30 pm', starts: 'First Monday of each month', seats: 15, fee: 1800, feeNote: 'Notes and weekly test', teacher: 'Sample teacher for maths', image: { file: 'maths.svg', alt: 'Curve and triangle drawn on a green board' },
      summary: 'The whole board syllabus, step by step, with a short test every week and time for questions.',
      body: 'This is an example of a course. Many students know the formula but not when to use it. We solve every type of question together first, and then alone.\n\nParents get a short message once a month: what is going well, and what needs practice.',
      plan: [{ title: 'Algebra', text: 'Polynomials, pairs of equations and quadratic equations.' }, { title: 'Geometry', text: 'Triangles, circles and the proofs that are asked most often.' }, { title: 'Trigonometry', text: 'From the first ratio to heights and distances.' }, { title: 'Revision', text: 'Old papers under exam conditions, corrected together.' }],
      included: ['Printed notes', 'Weekly test', 'One question hour each week'], bring: ['School book', 'Squared notebook', 'Geometry box'] },
    { title: 'Science for class 9 and 10', order: 2, featured: true, forWhom: 'Class 9 and 10', days: 'Tuesday, Thursday', time: '5 to 6.30 pm', starts: 'Any week', seats: 15, fee: 1600, feeNote: 'Notes and experiments', teacher: 'Sample teacher for science', image: { file: 'science.svg', alt: 'Flask with orange liquid and test tubes' },
      summary: 'Physics, chemistry and biology with small experiments, so that the topics make sense and stay in memory.',
      body: 'We begin with something you can see: a magnet, a leaf, a glass of water. The definition comes after that.\n\nNumericals in physics are practised in every lesson, because this is where most marks are lost.',
      plan: [{ title: 'Physics', text: 'Motion, light, electricity.' }, { title: 'Chemistry', text: 'Reactions, acids and bases, metals.' }, { title: 'Biology', text: 'Life processes, heredity, environment.' }],
      included: ['Printed notes', 'Simple experiments', 'Test after every chapter'], bring: ['School book', 'Notebook'] },
    { title: 'Spoken English for beginners', order: 3, featured: true, forWhom: 'Adults and students from 15', days: 'Saturday, Sunday', time: '10 to 11.30 am', starts: 'First weekend of each month', seats: 10, fee: 1500, feeNote: 'Workbook', teacher: 'Sample teacher for English', image: { file: 'books.svg', alt: 'Stack of colourful books with an apple' },
      summary: 'Speak from the first day: introductions, phone calls, interviews and everyday talk, in a small group.',
      body: 'You do not need perfect grammar to begin. You need practice, and people who do not laugh at mistakes.\n\nEvery lesson has one situation, such as a phone call or a visit to the bank. We listen, repeat and then play it in pairs.',
      plan: [{ title: 'About you', text: 'Introductions, family, work and daily life.' }, { title: 'Outside', text: 'Shops, travel, bank and doctor.' }, { title: 'At work', text: 'Phone calls, meetings and interviews.' }],
      included: ['Workbook', 'Recordings for practice at home'], bring: ['A notebook and some courage'] },
    { title: 'Exam revision weeks', order: 4, forWhom: 'Class 10 and 12', days: 'Monday to Saturday', time: '9 am to 12 noon', starts: 'January', seats: 20, fee: 3500, feeNote: 'All papers', image: { file: 'study.svg', alt: 'Student reading an open book under a desk lamp in the evening' },
      summary: 'Four weeks of old papers, corrected the same day, for students who know the topics but need speed.',
      body: 'One paper each morning, with a clock. After a break we correct it together, and everyone writes down their three most expensive mistakes.\n\nThis course does not replace the regular ones. If whole chapters are missing, start with [class 10 maths](/courses/class-10-maths).',
      plan: [], included: ['24 practice papers', 'Correction on the same day'], bring: ['Two pens', 'A watch without internet'] },
  ],
  blog: [
    { title: 'How to revise when two weeks are left', author: '', image: { file: 'study.svg', alt: 'Student at a desk in the evening' }, summary: 'Reading everything again feels good and helps little. This plan uses the time better.',
      body: 'Two weeks are short, but enough for a clear improvement.\n\n## Days 1 to 3: find the gaps\n\nSolve one old paper in each subject. Do not look anything up. Mark every question where you lost points.\n\n## Days 4 to 10: close them\n\nTake the topics with the most lost points first. Read for twenty minutes, then solve five questions without the book.\n\n## Days 11 to 13: practise the exam\n\nFull papers, with a clock. Learn to leave a question and come back to it.\n\n## The last day\n\nLook at your own list of mistakes and go to bed early. If you want company, look at our [revision weeks](/courses/exam-revision-weeks).' },
    { title: 'What parents can do without knowing the subject', author: '', image: { file: 'classroom.svg', alt: 'Teacher in front of a class' }, summary: 'You do not have to explain physics. These four things help more than you might think.',
      body: 'Many parents tell us that they cannot help because they have forgotten the topic. These things work anyway.\n\n## Ask for an explanation\n\n"Explain it to me" is one of the best exercises. If your child gets stuck, that is the place to practise.\n\n## Protect a fixed time\n\nThe same 45 minutes every day are better than four hours on Sunday.\n\n## Keep the phone in another room\n\nNot as a punishment. It is simply easier for everyone.\n\n## Praise the work, not the mark\n\nA child who is afraid of the result starts to hide problems. Tell us early, and we will [talk about it together](/contact).' },
  ],
  testimonials: [
    { person: 'Sample parent', about: 'Class 10 maths', quote: 'This is an example. Replace it with the real words of a parent, and ask for their permission first.' },
    { person: 'Sample student', about: 'Spoken English', quote: 'Short and specific quotes work best: what was difficult before, and what is easier now.' },
  ],
  faqs: [
    { question: 'Is there a trial lesson?', order: 1, answer: 'This is an example answer. Say if it costs something, and how to book it.' },
    { question: 'What happens if a student misses a lesson?', order: 2, answer: 'This is an example answer. Write if there are notes, a recording or another group to join.' },
    { question: 'How and when do we pay the fee?', order: 3, answer: 'This is an example answer. Write the payment methods, the date, and how to leave a course.' },
    { question: 'Can you promise a result?', order: 4, answer: 'No, and nobody honestly can. We can promise regular lessons, corrected tests and a clear word when something needs more work.' },
  ],
  pages: [
    { title: 'About us', slug: 'about', seoTitle: 'Our coaching centre and how we teach', image: { file: 'classroom.svg', alt: 'Teacher in front of a green board and four students' }, summary: 'Small classes where every student is seen, asked and answered.',
      body: 'This is an example text. Tell your own story here: who started the centre, when, and why.\n\n## How we teach\n\nFirst understand, then practise, then test. Every class has a limit, so there is time for questions.\n\n## What we do not do\n\nWe do not promise marks, and we do not show the names or results of students without permission.' },
    { title: 'Lessons at home and online', enquiryForm: true, summary: 'One student, one teacher: for those who need their own pace, or live too far away.',
      body: 'This is an example page. Owners can add pages like this in the admin, without any code.\n\n## When it helps\n\nAfter a long illness, before an important exam, or when a group is too fast or too slow.\n\n## How it works\n\n- A first talk with the student and a parent\n- One fixed teacher\n- A short report every month\n\n## What you need for online lessons\n\nA quiet place, a laptop or tablet, and stable internet. For most students, a [course](/courses) in a small group is just as good and costs less.' },
  ],
};
