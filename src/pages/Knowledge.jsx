import API_URL from '../api';
import { useEffect, useMemo, useState } from 'react'

import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  SlidersHorizontal,
  ArrowDownUp,
  Library,
} from 'lucide-react'

import Navbar from '../components/Navbar'
import { getRandomSectionBackground } from '../data/backgrounds'


const subjects = [
  {
    id: 'scientia',
    number: '01',
    title: 'Scientia',
    description: 'The principles, discoveries and workings of the natural world.',
    examples: 'Physics, chemistry, astronomy and general science.',
  },
  {
    id: 'computatica',
    number: '02',
    title: 'Computatica',
    description: 'The systems, theories and technologies behind computation.',
    examples: 'Computer science, programming, AI, cybersecurity and technology.',
  },
  {
    id: 'mathematica',
    number: '03',
    title: 'Mathematica',
    description: 'Patterns, structures, quantities and abstract reasoning.',
    examples: 'Mathematics, statistics, probability and logic.',
  },
  {
    id: 'psychologia',
    number: '04',
    title: 'Psychologia',
    description: 'The mind, behaviour and the intricacies of being human.',
    examples: 'Psychology, cognition, personality and human behaviour.',
  },
  {
    id: 'biologica',
    number: '05',
    title: 'Biologica',
    description: 'Life in its many forms, systems and processes.',
    examples: 'Biology, genetics, anatomy, physiology and life sciences.',
  },
  {
    id: 'philosophia',
    number: '06',
    title: 'Philosophia',
    description: 'Ideas, arguments and questions that rarely have simple answers.',
    examples: 'Philosophy, ethics, epistemology and schools of thought.',
  },
  {
    id: 'lingua',
    number: '07',
    title: 'Lingua',
    description: 'Language, communication and the structures behind words.',
    examples: 'Languages, linguistics, grammar and etymology.',
  },
  {
    id: 'miscellanea',
    number: '08',
    title: 'Miscellanea',
    description: 'Knowledge that refuses to stay within a single discipline.',
    examples: 'Interdisciplinary topics and everything else worth learning.',
  },
]

const statuses = [
  'To learn',
  'Learning',
  'Understood',
  'Needs revision',
]

const emptyEntry = {
  title: '',
  image: '',
  creator: '',
  genre: '',
  status: 'To learn',
  rating: '',
  explanation: '',
  notes: '',
}

// The existing database has one notes column.
// Store the explanation and detailed notes together as JSON,
// while remaining compatible with older plain-text entries.
function parseNotes(value) {
  if (!value) {
    return { explanation: '', notes: '' }
  }

  try {
    const parsed = JSON.parse(value)

    if (
      parsed &&
      typeof parsed === 'object' &&
      ('explanation' in parsed || 'notes' in parsed)
    ) {
      return {
        explanation: parsed.explanation || '',
        notes: parsed.notes || '',
      }
    }
  } catch {
    // Older entries may contain ordinary plain text.
  }

  return { explanation: '', notes: value }
}

function formatEntry(entry) {
  const parsedNotes = parseNotes(entry.notes)

  return {
    id: entry.id,
    collectionId: entry.collection_id,
    subcategory: entry.subcategory,
    title: entry.title,
    image: entry.image || '',
    creator: entry.creator || '',
    genre: entry.genre || '',
    status: entry.status || 'To learn',
    rating: entry.rating ?? '',
    explanation: parsedNotes.explanation,
    notes: parsedNotes.notes,
    createdAt: entry.created_at,
  }
}

function prepareEntry(entry) {
  return {
    id: entry.id,
    collection_id: 'knowledge',
    subcategory: entry.subcategory,
    title: entry.title,
    image: entry.image,
    creator: entry.creator,
    genre: entry.genre,
    status: entry.status,
    rating: entry.rating === '' ? null : Number(entry.rating),
    notes: JSON.stringify({
      explanation: entry.explanation,
      notes: entry.notes,
    }),
    created_at: entry.createdAt,
  }
}

function Knowledge() {
  const [selectedSubject, setSelectedSubject] = useState(null)
  const [entries, setEntries] = useState([])

  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState(emptyEntry)
  const [selectedEntry, setSelectedEntry] = useState(null)

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortBy, setSortBy] = useState('newest')

  const activeSubject = subjects.find(
    (subject) => subject.id === selectedSubject
  )

  const background = useMemo(() =>  getRandomSectionBackground('knowledge'), [])

  useEffect(() => {
    const fetchEntries = async () => {
      try {
        setLoading(true)
        setApiError('')

        const response = await fetch(API_URL)

        if (!response.ok) {
          throw new Error('Could not retrieve knowledge entries.')
        }

        const data = await response.json()

        setEntries(
          data
            .map(formatEntry)
            .filter((entry) => entry.collectionId === 'knowledge')
        )
      } catch (error) {
        console.error('Error fetching knowledge:', error)
        setApiError(
          'Unable to connect to the archive database. Make sure Flask is running.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchEntries()
  }, [])

  const currentEntries = entries.filter(
    (entry) => entry.subcategory === selectedSubject
  )

  const filteredEntries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    let result = currentEntries.filter((entry) => {
      const matchesSearch = !query || [
        entry.title,
        entry.creator,
        entry.genre,
        entry.explanation,
        entry.notes,
      ].some((value) =>
        (value || '').toLowerCase().includes(query)
      )

      const matchesStatus =
        statusFilter === 'all' || entry.status === statusFilter

      return matchesSearch && matchesStatus
    })

    result = [...result]

    if (sortBy === 'az') {
      result.sort((a, b) => a.title.localeCompare(b.title))
    }

    if (sortBy === 'za') {
      result.sort((a, b) => b.title.localeCompare(a.title))
    }

    if (sortBy === 'rating') {
      result.sort(
        (a, b) => Number(b.rating || -1) - Number(a.rating || -1)
      )
    }

    if (sortBy === 'newest') {
      result.sort((a, b) => b.createdAt - a.createdAt)
    }

    if (sortBy === 'oldest') {
      result.sort((a, b) => a.createdAt - b.createdAt)
    }

    return result
  }, [currentEntries, searchQuery, statusFilter, sortBy])

  const resetControls = () => {
    setSearchQuery('')
    setStatusFilter('all')
    setSortBy('newest')
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)
    setFormData(emptyEntry)
  }

  const goBack = () => {
    setSelectedSubject(null)
    setSelectedEntry(null)
    closeForm()
    resetControls()
  }

  const openAddForm = () => {
    setFormData(emptyEntry)
    setEditingId(null)
    setSelectedEntry(null)
    setShowForm(true)
  }

  const openEditForm = (entry) => {
    setFormData({
      title: entry.title,
      image: entry.image,
      creator: entry.creator,
      genre: entry.genre,
      status: entry.status,
      rating: entry.rating,
      explanation: entry.explanation,
      notes: entry.notes,
    })

    setEditingId(entry.id)
    setSelectedEntry(null)
    setShowForm(true)
  }

  const handleInputChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!formData.title.trim()) return

    setApiError('')

    const existingEntry = entries.find(
      (entry) => entry.id === editingId
    )

    const entryData = {
      ...formData,
      id: editingId || crypto.randomUUID(),
      collectionId: 'knowledge',
      subcategory: selectedSubject,
      rating: formData.rating === '' ? '' : Number(formData.rating),
      createdAt: existingEntry?.createdAt || Date.now(),
    }

    const isEditing = Boolean(editingId)

    try {
      const response = await fetch(
        isEditing ? `${API_URL}/${editingId}` : API_URL,
        {
          method: isEditing ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(prepareEntry(entryData)),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Unable to save knowledge entry.')
      }

      if (isEditing) {
        setEntries((previous) =>
          previous.map((entry) =>
            entry.id === editingId ? entryData : entry
          )
        )
      } else {
        setEntries((previous) => [...previous, entryData])
      }

      closeForm()
    } catch (error) {
      console.error('Error saving knowledge entry:', error)
      setApiError(error.message || 'Unable to save knowledge entry.')
    }
  }

  const deleteEntry = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this knowledge entry?'
    )

    if (!confirmed) return

    setApiError('')

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Unable to delete entry.')
      }

      setEntries((previous) =>
        previous.filter((entry) => entry.id !== id)
      )

      setSelectedEntry(null)
    } catch (error) {
      console.error('Error deleting knowledge entry:', error)
      setApiError(error.message || 'Unable to delete entry.')
    }
  }

  return (
    <main>
      <Navbar />

      <section
        className="collections-page"
        style={{
          backgroundImage: `
            linear-gradient(
              rgba(17, 17, 19, 0.42),
              rgba(17, 17, 19, 0.68)
            ),
            url("${background}")
          `,
        }}
      >
        <div className="collections-header">
          <p className="eyebrow">THE ARCHIVE · 003</p>

          <h1>
            The
            <br />
            Athenaeum.
          </h1>

          <p className="collections-intro">
            Things learned, things investigated, concepts understood
            and concepts that will probably need revisiting.
            A record of an occasionally functioning memory.
          </p>
        </div>

        {apiError && (
          <div className="archive-error" role="alert">
            {apiError}
          </div>
        )}

        {loading ? (
          <div className="archive-empty-state">
            <BookOpen size={35} />
            <h3>Opening the Athenaeum...</h3>
            <p>Retrieving your notes.</p>
          </div>
        ) : selectedSubject && selectedEntry ? (
          <section className="entry-details-view">
            <button
              className="back-button"
              onClick={() => setSelectedEntry(null)}
            >
              <ArrowLeft size={16} />
              BACK TO SUBJECT
            </button>

            <div className="entry-details-layout">
              <div className="entry-details-cover">
                {selectedEntry.image ? (
                  <img
                    src={selectedEntry.image}
                    alt={selectedEntry.title}
                  />
                ) : (
                  <div className="entry-no-cover">
                    <BookOpen size={42} />
                    <span>NO IMAGE AVAILABLE</span>
                  </div>
                )}
              </div>

              <div className="entry-details-content">
                <p className="eyebrow">
                  {activeSubject?.title.toUpperCase()} · KNOWLEDGE RECORD
                </p>

                <h2>{selectedEntry.title}</h2>

                {selectedEntry.creator && (
                  <p className="entry-details-creator">
                    Source: {selectedEntry.creator}
                  </p>
                )}

                <div className="entry-details-meta">
                  <div>
                    <span>LEARNING STATUS</span>
                    <p>{selectedEntry.status}</p>
                  </div>

                  {selectedEntry.genre && (
                    <div>
                      <span>TAGS</span>
                      <p>{selectedEntry.genre}</p>
                    </div>
                  )}
                </div>

                {selectedEntry.explanation && (
                  <div className="entry-details-notes">
                    <h3>In brief</h3>
                    <p>{selectedEntry.explanation}</p>
                  </div>
                )}

                <div className="entry-details-notes">
                  <h3>Study Notes</h3>
                  <p>
                    {selectedEntry.notes ||
                      'No detailed notes have been added yet.'}
                  </p>
                </div>

                <div className="entry-details-actions">
                  <button
                    className="add-entry-button"
                    onClick={() => openEditForm(selectedEntry)}
                  >
                    <Pencil size={15} />
                    EDIT NOTES
                  </button>

                  <button
                    className="cancel-entry-button"
                    onClick={() => deleteEntry(selectedEntry.id)}
                  >
                    <Trash2 size={15} />
                    DELETE
                  </button>
                </div>
              </div>
            </div>
          </section>
        ) : selectedSubject ? (
          <section className="archive-view">
            <button className="back-button" onClick={goBack}>
              <ArrowLeft size={16} />
              BACK TO ATHENAEUM
            </button>

            <p className="eyebrow">
              KNOWLEDGE · {activeSubject?.number}
            </p>

            <h2 className="archive-title">
              {activeSubject?.title}.
            </h2>

            <p className="archive-description">
              {activeSubject?.description} {activeSubject?.examples}
            </p>

            <div className="archive-toolbar">
              <div className="archive-entry-count">
                <Library size={17} />
                <span>
                  {currentEntries.length}{' '}
                  {currentEntries.length === 1 ? 'RECORD' : 'RECORDS'}
                </span>
              </div>

              <button
                className="add-entry-button"
                onClick={openAddForm}
              >
                <Plus size={16} />
                ADD KNOWLEDGE
              </button>
            </div>

            <div className="archive-controls">
              <div className="archive-search">
                <Search size={17} />

                <input
                  type="search"
                  placeholder="Search concepts, sources, tags and notes..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  aria-label="Search knowledge"
                />

                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              <div className="archive-filter-group">
                <label className="archive-select">
                  <SlidersHorizontal size={15} />

                  <select
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                    aria-label="Filter by learning status"
                  >
                    <option value="all">All statuses</option>
                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="archive-select">
                  <ArrowDownUp size={15} />

                  <select
                    value={sortBy}
                    onChange={(event) => setSortBy(event.target.value)}
                    aria-label="Sort knowledge entries"
                  >
                    <option value="newest">Recently added</option>
                    <option value="oldest">Oldest added</option>
                    <option value="az">Title: A–Z</option>
                    <option value="za">Title: Z–A</option>
                    <option value="rating">Highest rated</option>
                  </select>
                </label>
              </div>
            </div>

            {showForm && (
              <div className="entry-form-container">
                <div className="entry-form-heading">
                  <div>
                    <p className="eyebrow">
                      {editingId ? 'EDIT RECORD' : 'NEW RECORD'}
                    </p>

                    <h3>
                      {editingId ? 'Edit knowledge' : 'Record something learned'}
                    </h3>
                  </div>

                  <button
                    className="close-form-button"
                    onClick={closeForm}
                    type="button"
                    aria-label="Close form"
                  >
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="entry-form">
                  <label>
                    Concept / Topic *

                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      placeholder="Enter the concept or topic"
                      required
                    />
                  </label>

                  <label>
                    Image URL (optional)

                    <input
                      type="url"
                      name="image"
                      value={formData.image}
                      onChange={handleInputChange}
                      placeholder="https://example.com/image.jpg"
                    />
                  </label>

                  <label>
                    Source / Reference

                    <input
                      type="text"
                      name="creator"
                      value={formData.creator}
                      onChange={handleInputChange}
                      placeholder="Book, article, website, lecture..."
                    />
                  </label>

                  <label>
                    Tags

                    <input
                      type="text"
                      name="genre"
                      value={formData.genre}
                      onChange={handleInputChange}
                      placeholder="Algorithms, neural networks, cognition..."
                    />
                  </label>

                  <label>
                    Short explanation

                    <textarea
                      name="explanation"
                      value={formData.explanation}
                      onChange={handleInputChange}
                      placeholder="Explain the concept briefly in your own words."
                      rows="3"
                    />
                  </label>

                  <label>
                    Detailed study notes

                    <textarea
                      name="notes"
                      value={formData.notes}
                      onChange={handleInputChange}
                      placeholder="Write your explanations, examples, formulas, observations and anything you want to remember..."
                      rows="7"
                    />
                  </label>

                  <div className="entry-form-row">
                    <label>
                      Learning status

                      <select
                        name="status"
                        value={formData.status}
                        onChange={handleInputChange}
                      >
                        {statuses.map((status) => (
                          <option key={status}>{status}</option>
                        ))}
                      </select>
                    </label>

                    <label>
                      Confidence / 10

                      <input
                        type="number"
                        name="rating"
                        value={formData.rating}
                        onChange={handleInputChange}
                        placeholder="Optional"
                        min="0"
                        max="10"
                        step="0.1"
                      />
                    </label>
                  </div>

                  <div className="entry-form-actions">
                    <button
                      type="button"
                      className="cancel-entry-button"
                      onClick={closeForm}
                    >
                      CANCEL
                    </button>

                    <button
                      type="submit"
                      className="add-entry-button"
                    >
                      {editingId ? 'SAVE CHANGES' : 'SAVE KNOWLEDGE'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {filteredEntries.length > 0 ? (
              <div className="entry-gallery">
                {filteredEntries.map((entry) => (
                  <article className="entry-card" key={entry.id}>
                    <div className="entry-cover">
                      {entry.image ? (
                        <img src={entry.image} alt={entry.title} />
                      ) : (
                        <div className="entry-no-cover">
                          <BookOpen size={36} strokeWidth={1.2} />
                          <span>NO IMAGE</span>
                        </div>
                      )}

                      <span className="entry-status">
                        {entry.status}
                      </span>
                    </div>

                    <div className="entry-card-content">
                      <h3>{entry.title}</h3>

                      {entry.creator && (
                        <p className="entry-creator">
                          {entry.creator}
                        </p>
                      )}

                      {entry.genre && (
                        <p className="entry-genre">
                          {entry.genre}
                        </p>
                      )}

                      {entry.explanation && (
                        <p className="entry-notes">
                          {entry.explanation}
                        </p>
                      )}

                      <div className="entry-card-actions">
                        <button onClick={() => setSelectedEntry(entry)}>
                          <Library size={15} />
                          VIEW NOTES
                        </button>

                        <button onClick={() => openEditForm(entry)}>
                          <Pencil size={15} />
                          EDIT
                        </button>

                        <button onClick={() => deleteEntry(entry.id)}>
                          <Trash2 size={15} />
                          DELETE
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              !showForm && (
                <div className="archive-empty-state">
                  <BookOpen size={38} strokeWidth={1.2} />

                  <h3>
                    {currentEntries.length === 0
                      ? 'A blank page. For now.'
                      : 'No matching records.'}
                  </h3>

                  <p>
                    {currentEntries.length === 0
                      ? 'Every subject begins somewhere. Add a concept, idea or something you have learned.'
                      : 'Try changing your search or filters.'}
                  </p>

                  {currentEntries.length === 0 && (
                    <button
                      className="add-entry-button"
                      onClick={openAddForm}
                    >
                      <Plus size={16} />
                      ADD FIRST RECORD
                    </button>
                  )}
                </div>
              )
            )}
          </section>
        ) : (
          <section className="subcategory-section">
            <div className="subcategory-grid">
              {subjects.map((subject) => (
                <button
                  className="subcategory-item"
                  key={subject.id}
                  onClick={() => {
                    setSelectedSubject(subject.id)
                    resetControls()
                  }}
                >
                  <span className="subcategory-number">
                    {subject.number}
                  </span>

                  <span>{subject.title}</span>

                  <ArrowUpRight size={16} />
                </button>
              ))}
            </div>

            <p className="coming-soon">
              Eight disciplines. An indefinite number of things to learn.
            </p>
          </section>
        )}
      </section>
    </main>
  )
}

export default Knowledge
