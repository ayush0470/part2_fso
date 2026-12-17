const Header = ({ courseName }) => <h2>{courseName}</h2>

const Part = ({ part }) => <p>{part.name} {part.exercises}</p>

const Total = ({ exerciseTotal }) => <b>total of {exerciseTotal} exercises </b>

const Content = ({ parts }) => {
  console.log({ parts })
  const exerciseTotal = parts.reduce((a, c) => a + c.exercises, 0)
  return (
    <div>
      {parts.map(part => {
        return (
          <Part key={part.id} part={part} />
        )
      }
      )}
      <Total exerciseTotal={exerciseTotal} />
    </div>
  )
}

const Course = ({ courses }) => {
  return (
    <div>
      {courses.map(course => {
        return (
          <div key={course.id}>
              <Header courseName={course.name} />
              <Content parts={course.parts} />
          </div>
        )
      }
      )}
    </div>
  )
}

export default Course