
import { useState, useMemo, useEffect } from 'react'

import {
  BookOpen,
  Clapperboard,
  Music2,
  Gamepad2,
  Palette,
  Layers3,
  ArrowUpRight,
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  X,
  Star,
  Library,
  Search,
  SlidersHorizontal,
  ArrowDownUp,
} from 'lucide-react'

import Navbar from '../components/Navbar'

import {
  getRandomBackground,
  getRandomCollectionBackground,
} from '../data/backgrounds'

const API_URL = 'http://127.0.0.1:5000/api/entries'

const collections = [
  {
    id: 'reading',
    number: '01',
    title: 'Scriptorium',
    description: "Things I've read, am reading, or will eventually get around to reading. Allegedly.",
    icon: BookOpen,
    subcategories: ['Manga', 'Manhwa', 'Manhua', 'Webtoons'],
  },
  {
    id: 'watching',
    number: '02',
    title: 'Cinematheque',
    description: 'Things watched, currently watching, or abandoned halfway.',
    icon: Clapperboard,
    subcategories: [
      'K-Dramas', 'C-Dramas', 'J-Dramas', 'Thai Dramas',
      'Other Dramas', 'Bollywood', 'Hollywood', 'Tollywood',
      'International Movies', 'Anime', 'TV Series',
      'Animated Series', 'Documentaries', 'Reality Shows',
    ],
  },
  {
    id: 'listening',
    number: '03',
    title: 'Melothèque',
    description: 'Songs, artists, albums and music that I keep coming back to.',
    icon: Music2,
    subcategories: [
      'Songs', 'Albums', 'Artists', 'Playlists',
      'Soundtracks', 'Instrumental Music',
    ],
  },
  {
    id: 'gaming',
    number: '04',
    title: 'Ludotheque',
    description: 'Just one more game. Famous last words.',
    icon: Gamepad2,
    subcategories: [
      'PC Games', 'Mobile Games', 'Console Games',
      'Indie Games', 'Visual Novels',
    ],
  },
  {
    id: 'hobbies',
    number: '05',
    title: 'Pastimes Obscura',
    description: 'Things I enjoy, explore or get randomly obsessed with.',
    icon: Palette,
    subcategories: [
      'Art', 'Photography', 'Crafts',
      'Writing', 'Personal Projects', 'Other Interests',
    ],
  },
  {
    id: 'miscellaneous',
    number: '06',
    title: 'Apocrypha',
    description: "Completely random things I can't categorise.",
    icon: Layers3,
    subcategories: [
      'Recommendations', 'Personal Lists',
      'Interesting Finds', 'Random Collections', 'Other',
    ],
  },
]

const emptyEntry = {
  title: '',
  image: '',
  creator: '',
  genre: '',
  status: 'Plan to read',
  rating: '',
  notes: '',
}

// Convert Flask's snake_case fields into the frontend's camelCase format.
function formatEntry(entry) {
  return {
    id: entry.id,
    collectionId: entry.collection_id,
    subcategory: entry.subcategory,
    title: entry.title,
    image: entry.image || '',
    creator: entry.creator || '',
    genre: entry.genre || '',
    status: entry.status || '',
    rating: entry.rating ?? '',
    notes: entry.notes || '',
    createdAt: entry.created_at,
  }
}

// Convert frontend entry data into Flask's expected format.
function prepareEntry(entry) {
  return {
    id: entry.id,
    collection_id: entry.collectionId,
    subcategory: entry.subcategory,
    title: entry.title,
    image: entry.image,
    creator: entry.creator,
    genre: entry.genre,
    status: entry.status,
    rating: entry.rating === '' ? null : Number(entry.rating),
    notes: entry.notes,
    created_at: entry.createdAt,
  }
}

function Collections() {
  const [selectedCollection, setSelectedCollection] = useState(null)
  const [selectedSubcategory, setSelectedSubcategory] = useState(null)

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

  const activeCollection = collections.find(
    (collection) => collection.id === selectedCollection
  )

  const randomBackground = useMemo(() => {
    return selectedCollection
      ? getRandomCollectionBackground(selectedCollection)
      : getRandomBackground()
  }, [selectedCollection])

  // Fetch saved entries from SQLite when the component loads.
  useEffect(() => {
    const fetchEntries = async () => {
      try {
        setLoading(true)
        setApiError('')

        const response = await fetch(API_URL)

        if (!response.ok) {
          throw new Error('Could not retrieve archive entries.')
        }

        const data = await response.json()
        setEntries(data.map(formatEntry))
      } catch (error) {
        console.error('Error fetching entries:', error)
        setApiError(
          'Unable to connect to the archive database. Make sure the Flask backend is running.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchEntries()
  }, [])

  const currentEntries = entries.filter(
    (entry) =>
      entry.collectionId === selectedCollection &&
      entry.subcategory === selectedSubcategory
  )

  const filteredEntries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    let result = currentEntries.filter((entry) => {
      const matchesSearch = !query || [
        entry.title,
        entry.creator,
        entry.genre,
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
      result.sort((a, b) => {
        const ratingA = a.rating === '' ? -1 : Number(a.rating)
        const ratingB = b.rating === '' ? -1 : Number(b.rating)
        return ratingB - ratingA
      })
    }

    if (sortBy === 'newest') {
      result.sort((a, b) => b.createdAt - a.createdAt)
    }

    if (sortBy === 'oldest') {
      result.sort((a, b) => a.createdAt - b.createdAt)
    }

    return result
  }, [currentEntries, searchQuery, statusFilter, sortBy])

  const resetArchiveControls = () => {
    setSearchQuery('')
    setStatusFilter('all')
    setSortBy('newest')
  }

  // Navigation
  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)
    setFormData(emptyEntry)
  }

  const goBackToCollections = () => {
    setSelectedCollection(null)
    setSelectedSubcategory(null)
    setSelectedEntry(null)
    closeForm()
    resetArchiveControls()
  }

  const goBackToSubcategories = () => {
    setSelectedSubcategory(null)
    setSelectedEntry(null)
    closeForm()
    resetArchiveControls()
  }

  const goBackToArchive = () => {
    setSelectedEntry(null)
  }

  // Form functions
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

  // Save an entry to SQLite.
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
      collectionId: selectedCollection,
      subcategory: selectedSubcategory,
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
        throw new Error(data.error || 'Unable to save entry.')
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
      console.error('Error saving entry:', error)
      setApiError(error.message || 'Something went wrong while saving.')
    }
  }

  // Delete an entry from SQLite.
  const deleteEntry = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this entry?'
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
      console.error('Error deleting entry:', error)
      setApiError(error.message || 'Something went wrong while deleting.')
    }
  }

  return (
    <main>
      <Navbar />

      <section
        className="collections-page"
        style={{
          backgroundImage: randomBackground
            ? `
              linear-gradient(
                rgba(17, 17, 19, 0.42),
                rgba(17, 17, 19, 0.68)
              ),
              url("${randomBackground}")
            `
            : `
              linear-gradient(
                rgba(17, 17, 19, 0.42),
                rgba(17, 17, 19, 0.68)
              )
            `,
        }}
      >
        <div className="collections-header">
          <p className="eyebrow">THE ARCHIVE · 001</p>

          <h1>
            The
            <br />
            Collections.
          </h1>

          <p className="collections-intro">
            A somewhat organised collection of things I've
            accumulated along the way. Stories, music, games,
            interests and everything else I'm keeping track of.
          </p>
        </div>

        {apiError && (
          <div className="archive-error" role="alert">
            {apiError}
          </div>
        )}

        {loading ? (
          <div className="archive-empty-state">
            <Library size={35} />
            <h3>Opening the archive...</h3>
            <p>Retrieving your saved records.</p>
          </div>
        ) : activeCollection && selectedSubcategory && selectedEntry ? (
          <section className="entry-details-view">
            <button
              className="back-button"
              onClick={goBackToArchive}
            >
              <ArrowLeft size={16} />
              BACK TO ARCHIVE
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
                    <span>NO COVER AVAILABLE</span>
                  </div>
                )}
              </div>

              <div className="entry-details-content">
                <p className="eyebrow">
                  {selectedSubcategory.toUpperCase()} · ARCHIVE ENTRY
                </p>

                <h2>{selectedEntry.title}</h2>

                {selectedEntry.creator && (
                  <p className="entry-details-creator">
                    By {selectedEntry.creator}
                  </p>
                )}

                <div className="entry-details-meta">
                  <div>
                    <span>STATUS</span>
                    <p>{selectedEntry.status}</p>
                  </div>

                  {selectedEntry.genre && (
                    <div>
                      <span>GENRE</span>
                      <p>{selectedEntry.genre}</p>
                    </div>
                  )}

                  {selectedEntry.rating !== '' && (
                    <div>
                      <span>RATING</span>
                      <p className="entry-details-rating">
                        <Star size={15} fill="currentColor" />
                        {selectedEntry.rating}/10
                      </p>
                    </div>
                  )}
                </div>

                <div className="entry-details-notes">
                  <h3>Personal Notes</h3>
                  <p>
                    {selectedEntry.notes ||
                      'No personal notes have been added to this entry yet.'}
                  </p>
                </div>

                <div className="entry-details-actions">
                  <button
                    className="add-entry-button"
                    onClick={() => openEditForm(selectedEntry)}
                  >
                    <Pencil size={15} />
                    EDIT ENTRY
                  </button>

                  <button
                    className="cancel-entry-button"
                    onClick={() => deleteEntry(selectedEntry.id)}
                  >
                    <Trash2 size={15} />
                    DELETE ENTRY
                  </button>
                </div>
              </div>
            </div>
          </section>
        ) : activeCollection && selectedSubcategory ? (
          <section className="archive-view">
            <button
              className="back-button"
              onClick={goBackToSubcategories}
            >
              <ArrowLeft size={16} />
              BACK TO {activeCollection.title.toUpperCase()}
            </button>

            <p className="eyebrow">
              {activeCollection.title.toUpperCase()} · ARCHIVE
            </p>

            <h2 className="archive-title">
              {selectedSubcategory}.
            </h2>

            <p className="archive-description">
              Your personal collection of {selectedSubcategory.toLowerCase()}.
              Things you've discovered, enjoyed, and decided were worth keeping.
            </p>

            <div className="archive-toolbar">
              <div className="archive-entry-count">
                <Library size={17} />
                <span>
                  {currentEntries.length}{' '}
                  {currentEntries.length === 1 ? 'ENTRY' : 'ENTRIES'}
                </span>
              </div>

              <button
                className="add-entry-button"
                onClick={openAddForm}
              >
                <Plus size={16} />
                ADD ENTRY
              </button>
            </div>

            <div className="archive-controls">
              <div className="archive-search">
                <Search size={17} />

                <input
                  type="search"
                  placeholder="Search titles, creators, genres, notes..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  aria-label="Search archive entries"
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
                    aria-label="Filter by status"
                  >
                    <option value="all">All statuses</option>
                    <option value="Plan to read">Plan to read</option>
                    <option value="Reading">Reading</option>
                    <option value="Completed">Completed</option>
                    <option value="On hold">On hold</option>
                    <option value="Dropped">Dropped</option>
                  </select>
                </label>

                <label className="archive-select">
                  <ArrowDownUp size={15} />

                  <select
                    value={sortBy}
                    onChange={(event) => setSortBy(event.target.value)}
                    aria-label="Sort archive entries"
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
                      {editingId ? 'Edit entry' : 'Add an entry'}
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
                    Title *

                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      placeholder="Enter the title"
                      required
                    />
                  </label>

                  <label>
                    Cover image URL

                    <input
                      type="url"
                      name="image"
                      value={formData.image}
                      onChange={handleInputChange}
                      placeholder="https://example.com/image.jpg"
                    />
                  </label>

                  <label>
                    Author / Artist / Creator

                    <input
                      type="text"
                      name="creator"
                      value={formData.creator}
                      onChange={handleInputChange}
                      placeholder="Enter creator's name"
                    />
                  </label>

                  <label>
                    Genre

                    <input
                      type="text"
                      name="genre"
                      value={formData.genre}
                      onChange={handleInputChange}
                      placeholder="Fantasy, romance, action..."
                    />
                  </label>

                  <div className="entry-form-row">
                    <label>
                      Status

                      <select
                        name="status"
                        value={formData.status}
                        onChange={handleInputChange}
                      >
                        <option>Plan to read</option>
                        <option>Reading</option>
                        <option>Completed</option>
                        <option>On hold</option>
                        <option>Dropped</option>
                      </select>
                    </label>

                    <label>
                      Rating / 10

                      <input
                        type="number"
                        name="rating"
                        value={formData.rating}
                        onChange={handleInputChange}
                        placeholder="e.g. 8.5"
                        min="0"
                        max="10"
                        step="0.1"
                      />
                    </label>
                  </div>

                  <label>
                    Personal notes

                    <textarea
                      name="notes"
                      value={formData.notes}
                      onChange={handleInputChange}
                      placeholder="Your thoughts, favourite characters, memorable moments..."
                      rows="5"
                    />
                  </label>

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
                      {editingId ? 'SAVE CHANGES' : 'SAVE ENTRY'}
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
                        <img
                          src={entry.image}
                          alt={entry.title}
                        />
                      ) : (
                        <div className="entry-no-cover">
                          <BookOpen size={36} strokeWidth={1.2} />
                          <span>NO COVER</span>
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

                      {entry.rating !== '' && (
                        <div className="entry-rating">
                          <Star size={14} fill="currentColor" />
                          {entry.rating}/10
                        </div>
                      )}

                      <div className="entry-card-actions">
                        <button
                          onClick={() => setSelectedEntry(entry)}
                        >
                          <Library size={15} />
                          VIEW DETAILS
                        </button>

                        <button
                          onClick={() => openEditForm(entry)}
                        >
                          <Pencil size={15} />
                          EDIT
                        </button>

                        <button
                          onClick={() => deleteEntry(entry.id)}
                        >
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
                      ? 'Nothing here. Yet.'
                      : 'No matching entries.'}
                  </h3>

                  <p>
                    {currentEntries.length === 0
                      ? "Your collection is currently empty. Add something you've read, discovered, or decided was worth remembering."
                      : 'Try changing your search or filters to find what you are looking for.'}
                  </p>

                  {currentEntries.length === 0 && (
                    <button
                      className="add-entry-button"
                      onClick={openAddForm}
                    >
                      <Plus size={16} />
                      ADD YOUR FIRST ENTRY
                    </button>
                  )}
                </div>
              )
            )}
          </section>
        ) : activeCollection ? (
          <section className="subcategory-section">
            <button
              className="back-button"
              onClick={goBackToCollections}
            >
              <ArrowLeft size={16} />
              BACK TO COLLECTIONS
            </button>

            <p className="eyebrow">
              COLLECTION {activeCollection.number}
            </p>

            <h2>{activeCollection.title}</h2>

            <p className="subcategory-description">
              {activeCollection.description}
            </p>

            <div className="subcategory-grid">
              {activeCollection.subcategories.map(
                (subcategory, index) => (
                  <button
                    className="subcategory-item"
                    key={subcategory}
                    onClick={() => {
                      setSelectedSubcategory(subcategory)
                      resetArchiveControls()
                    }}
                  >
                    <span className="subcategory-number">
                      {String(index + 1).padStart(2, '0')}
                    </span>

                    <span>{subcategory}</span>

                    <ArrowUpRight size={16} />
                  </button>
                )
              )}
            </div>

            <p className="coming-soon">
              Choose a category to explore its archive.
            </p>
          </section>
        ) : (
          <>
            <div className="collections-grid">
              {collections.map((collection) => {
                const Icon = collection.icon

                return (
                  <button
                    className="collection-card"
                    key={collection.id}
                    onClick={() => setSelectedCollection(collection.id)}
                  >
                    <div className="collection-card-top">
                      <span className="collection-number">
                        {collection.number}
                      </span>

                      <Icon size={23} strokeWidth={1.4} />
                    </div>

                    <div className="collection-card-bottom">
                      <h2>{collection.title}</h2>

                      <p>{collection.description}</p>

                      <span className="collection-explore">
                        EXPLORE
                        <ArrowUpRight size={15} />
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>

            <p className="collections-note">
              Six categories...
              <br />
              Why do I have so many things to keep track of?
            </p>
          </>
        )}
      </section>
    </main>
  )
}

export default Collections
