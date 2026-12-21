import { useEffect, useState } from 'react'
import axios from 'axios'
import personService from './services/persons'

const Filter = ({ value, onChange }) => {
  return (
    <div>
      filter shown with <input value={value} onChange={onChange} />
    </div>
  )
}
const PersonForm = ({ addPerson, newName, handleNameChange, newNumber, handleNumberChange }) => {
  return (
    <form onSubmit={addPerson}>
      <div>name: <input value={newName} onChange={handleNameChange} /></div>
      <div>number: <input value={newNumber} onChange={handleNumberChange} /></div>
      <div><button type="submit">add</button></div>
    </form>
  )
}

const Person = ({ person, deletePerson }) => {
  return (
    <div>
      {person.name} {person.number}
      <button onClick={deletePerson}>delete</button>
    </div>
  )
}

const Notification = ({ message, messageType }) => {
  if (message === null) {
    return null
  }
  return (
    <div className={messageType}>
      {message}
    </div>
  )
}

const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [filterName, setFilterName] = useState('')
  const [message, setMessage] = useState(null)
  const [messageType, setMessageType] = useState('success')

  const namesToShow = filterName === ''
    ? persons
    : persons.filter(person => person.name.toLowerCase().includes(filterName.toLowerCase()))

  const handleNameChange = (event) => {
    setNewName(event.target.value)
  }
  const handleNumberChange = (event) => {
    setNewNumber(event.target.value)
  }
  const handleFilterChange = (event) => {
    setFilterName(event.target.value)
  }

  useEffect(() => {
    personService
      .getAll()
      .then(initialPersons => {
        setPersons(initialPersons)
      })
  }, [])

  const addPerson = (event) => {
    event.preventDefault()
    const nameAlreadyExists = persons.some(person => person.name.toLowerCase() === newName.toLowerCase())
    const nameObject = {
      name: newName,
      number: newNumber
    }
    if (nameAlreadyExists) {
      if (window.confirm(`${newName} is already added to phonebook, replace the old number with a new one?`)) {
        const person_id = persons.find((person) => person.name.toLowerCase() === newName.toLowerCase()).id
        personService.update(person_id, nameObject)
          .then(returnedPerson => {
            setPersons(persons.map(person => person.id === person_id ? returnedPerson : person))
            setMessage(`Number updated for ${returnedPerson.name}. New number : ${returnedPerson.number}`)
            setMessageType('success')
            setTimeout(() => {
              setMessage(null)
            }, 5000)
            setNewName('')
            setNewNumber('')
          })
          .catch(error =>{
            setMessage(`Information of ${newName} has already been removed from server`)
            setMessageType('error')
            setPersons(persons.filter(person => person.name != newName))
            setNewName('')
            setNewNumber('')
            setTimeout(() => {
              setMessage(null)
              setMessageType('success')
            },5000)
          })
        return
      }
    }
    personService.create(nameObject).then(returnedPerson => {
      setPersons(persons.concat(returnedPerson))
      setMessage(`Added ${returnedPerson.name}`)
      setMessageType('success')
      setTimeout(() => {
        setMessage(null)
      }, 5000)
      setNewName('')
      setNewNumber('')
    })
  }

  const deletePersonWithId = (id) => {
    const url = `http://localhost:3001/persons/${id}`;
    const person = persons.find((person) => person.id === id)
    if (window.confirm(`Delete ${person.name} ?`)) {
      axios.delete(url).then((response) => {
        setPersons(persons.filter(person => person.id != id))
      })
    }
  }

  return (
    <div>
      <h2>Phonebook</h2>
      <Notification message={message} messageType={messageType}/>
      <Filter value={filterName} onChange={handleFilterChange} />
      <h3>add a new</h3>
      <PersonForm addPerson={addPerson} newName={newName} handleNameChange={handleNameChange} newNumber={newNumber} handleNumberChange={handleNumberChange} />
      <h3>Numbers</h3>
      <div>
        {namesToShow.map(person =>
          <Person key={person.id} person={person} deletePerson={() => deletePersonWithId(person.id)} />
        )}
      </div>
    </div>
  )
}

export default App