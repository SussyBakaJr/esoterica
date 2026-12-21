import API_URL from '../api';
import { useEffect, useMemo, useState } from 'react'

import {
  ArrowLeft,
  ArrowUpRight,
  Compass,
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  SlidersHorizontal,
  ArrowDownUp,
  Star,
  Library,
  Globe,
} from 'lucide-react'

import Navbar from '../components/Navbar'
import { getRandomSectionBackground } from '../data/backgrounds'



const categories = [
  {
    id: 'technologica',
    number: '01',
    title: 'Technologica',
    description: 'The digital world, its tools, inventions and peculiar corners.',
    examples: 'Websites, apps, software, digital tools and internet finds.',
  },
  {
    id: 'personae',
    number: '02',
    title: 'Personae',
    description: 'People whose lives, work or ideas caught my attention.',
    examples: 'Historical figures, artists, creators and interesting personalities.',
  },
  {
    id: 'loci',
    number: '03',
    title: 'Loci',
    description: 'Places worth knowing about, whether visited or not.',
    examples: 'Cities, architecture, landmarks and unusual locations.',
  },
  {
    id: 'ars',
    number: '04',
    title: 'Ars et Aesthetica',
    description: 'Things worth looking at, appreciating or drawing inspiration from.',
    examples: 'Art, photography, design, fashion and visual inspiration.',
  },
  {
    id: 'naturalia',
    number: '05',
    title: 'Naturalia',
    description: 'The natural world and its endless peculiarities.',
    examples: 'Animals, plants, biology and natural phenomena.',
  },
  {
    id: 'chronica',
    number: '06',
    title: 'Chronica',
    description: 'Fragments of the past that deserve a second look.',
    examples: 'Historical events, civilisations, artefacts and forgotten stories.',
  },
  {
    id: 'mirabilia',
    number: '07',
    title: 'Mirabilia',
    description: 'The unusual, unexpected and wonderfully strange.',
    examples: 'Curious facts, strange discoveries and unexplained phenomena.',
  },
  {
    id: 'miscellanea',
    number: '08',
    title: 'Miscellanea',
    description: 'Everything else that refuses to fit neatly elsewhere.',
    examples: 'Random finds, miscellaneous discoveries and assorted curiosities.',
  },
]

const statuses = [
  'Want to explore',
  'Explored',
  'Keeping for reference',
  'Archived',
]

const emptyEntry = {
  title: '',
  image: '',
  creator: '',
  genre: '',
  status: 'Want to explore',
  rating: '',
  notes: '',
}

function formatEntry(entry) {
  return {
    id: entry.id,
    collectionId: entry.collection_id,
    subcategory: entry.subcategory,
    title: entry.title,
    image: entry.image || '',
    creator: entry.creator || '',
    genre: entry.genre || '',
    status: entry.status || 'Want to explore',
    rating: entry.rating ?? '',
    notes: entry.notes || '',
    createdAt: entry.created_at,
  }
}

function prepareEntry(entry) {
  return {
    id: entry.id,
    collection_id: 'discoveries',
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

function Discoveries() {
  const [selectedCategory, setSelectedCategory] = useState(null)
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

  const activeCategory = categories.find(
    (category) => category.id === selectedCategory
  )

  const background = useMemo(
    () => getRandomSectionBackground('discoveries'),
    []
  )

  // Retrieve only Discoveries entries from the shared database.
  useEffect(() => {
    const fetchEntries = async () => {
      try {
        setLoading(true)
        setApiError('')

        const response = await fetch(API_URL)

        if (!response.ok) {
          throw new Error('Could not retrieve discoveries.')
        }

        const data = await response.json()

        setEntries(
          data
            .map(formatEntry)
            .filter((entry) => entry.collectionId === 'discoveries')
        )
      } catch (error) {
        console.error('Error fetching discoveries:', error)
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
    (entry) => entry.subcategory === selectedCategory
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

  const goBack = () => {
    setSelectedCategory(null)
    setSelectedEntry(null)
    closeForm()
    resetControls()
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)
    setFormData(emptyEntry)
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
      collectionId: 'discoveries',
      subcategory: selectedCategory,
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
        throw new Error(data.error || 'Unable to save discovery.')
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
      console.error('Error saving discovery:', error)
      setApiError(error.message || 'Unable to save discovery.')
    }
  }

  const deleteEntry = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this discovery?'
    )

    if (!confirmed) return

    setApiError('')

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Unable to delete discovery.')
      }

      setEntries((previous) =>
        previous.filter((entry) => entry.id !== id)
      )

      setSelectedEntry(null)
    } catch (error) {
      console.error('Error deleting discovery:', error)
      setApiError(error.message || 'Unable to delete discovery.')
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
          <p className="eyebrow">THE ARCHIVE · 002</p>

          <h1>
            The
            <br />
            Discoveries.
          </h1>

          <p className="collections-intro">
            Interesting things rarely announce themselves.
            Sometimes you simply stumble upon something and
            decide it's worth remembering.
          </p>
        </div>

        {apiError && (
          <div className="archive-error" role="alert">
            {apiError}
          </div>
        )}

        {loading ? (
          <div className="archive-empty-state">
            <Compass size={35} />
            <h3>Opening the archive...</h3>
            <p>Retrieving your discoveries.</p>
          </div>
        ) : selectedCategory && selectedEntry ? (
          <section className="entry-details-view">
            <button
              className="back-button"
              onClick={() => setSelectedEntry(null)}
            >
              <ArrowLeft size={16} />
              BACK TO DISCOVERIES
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
                    <Compass size={42} />
                    <span>NO IMAGE AVAILABLE</span>
                  </div>
                )}
              </div>

              <div className="entry-details-content">
                <p className="eyebrow">
                  {activeCategory?.title.toUpperCase()} · DISCOVERY
                </p>

                <h2>{selectedEntry.title}</h2>

                {selectedEntry.creator && (
                  <p className="entry-details-creator">
                    Source / By {selectedEntry.creator}
                  </p>
                )}

                <div className="entry-details-meta">
                  <div>
                    <span>STATUS</span>
                    <p>{selectedEntry.status}</p>
                  </div>

                  {selectedEntry.genre && (
                    <div>
                      <span>SUBJECT / TAGS</span>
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
                  <h3>Why I kept this</h3>
                  <p>
                    {selectedEntry.notes ||
                      'No notes have been added to this discovery yet.'}
                  </p>
                </div>

                <div className="entry-details-actions">
                  <button
                    className="add-entry-button"
                    onClick={() => openEditForm(selectedEntry)}
                  >
                    <Pencil size={15} />
                    EDIT DISCOVERY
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
        ) : selectedCategory ? (
          <section className="archive-view">
            <button className="back-button" onClick={goBack}>
              <ArrowLeft size={16} />
              BACK TO DISCOVERIES
            </button>

            <p className="eyebrow">
              DISCOVERIES · {activeCategory?.number}
            </p>

            <h2 className="archive-title">
              {activeCategory?.title}.
            </h2>

            <p className="archive-description">
              {activeCategory?.description} {activeCategory?.examples}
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
                ADD DISCOVERY
              </button>
            </div>

            <div className="archive-controls">
              <div className="archive-search">
                <Search size={17} />

                <input
                  type="search"
                  placeholder="Search discoveries, sources, tags, notes..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  aria-label="Search discoveries"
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
                    aria-label="Sort discoveries"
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
                      {editingId ? 'EDIT DISCOVERY' : 'NEW DISCOVERY'}
                    </p>

                    <h3>
                      {editingId ? 'Edit discovery' : 'Record a discovery'}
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
                    Name / Title *

                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      placeholder="What did you discover?"
                      required
                    />
                  </label>

                  <label>
                    Image URL

                    <input
                      type="url"
                      name="image"
                      value={formData.image}
                      onChange={handleInputChange}
                      placeholder="https://example.com/image.jpg"
                    />
                  </label>

                  <label>
                    Source / Creator / Attribution

                    <input
                      type="text"
                      name="creator"
                      value={formData.creator}
                      onChange={handleInputChange}
                      placeholder="Where did you find it? Who created it?"
                    />
                  </label>

                  <label>
                    Subject / Tags

                    <input
                      type="text"
                      name="genre"
                      value={formData.genre}
                      onChange={handleInputChange}
                      placeholder="Architecture, Renaissance, wildlife..."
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
                        {statuses.map((status) => (
                          <option key={status}>{status}</option>
                        ))}
                      </select>
                    </label>

                    <label>
                      Personal rating / 10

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

                  <label>
                    Notes

                    <textarea
                      name="notes"
                      value={formData.notes}
                      onChange={handleInputChange}
                      placeholder="What caught your attention? Why is this worth remembering?"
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
                      {editingId ? 'SAVE CHANGES' : 'SAVE DISCOVERY'}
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
                          <Globe size={36} strokeWidth={1.2} />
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

                      {entry.rating !== '' && (
                        <div className="entry-rating">
                          <Star size={14} fill="currentColor" />
                          {entry.rating}/10
                        </div>
                      )}

                      <div className="entry-card-actions">
                        <button onClick={() => setSelectedEntry(entry)}>
                          <Library size={15} />
                          VIEW DETAILS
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
                  <Compass size={38} strokeWidth={1.2} />

                  <h3>
                    {currentEntries.length === 0
                      ? 'Nothing discovered. Yet.'
                      : 'No matching discoveries.'}
                  </h3>

                  <p>
                    {currentEntries.length === 0
                      ? 'An interesting find will eventually turn up here. You can also add one yourself.'
                      : 'Try changing your search or filters.'}
                  </p>

                  {currentEntries.length === 0 && (
                    <button
                      className="add-entry-button"
                      onClick={openAddForm}
                    >
                      <Plus size={16} />
                      RECORD FIRST DISCOVERY
                    </button>
                  )}
                </div>
              )
            )}
          </section>
        ) : (
          <section className="subcategory-section">
            <div className="subcategory-grid">
              {categories.map((category) => (
                <button
                  className="subcategory-item"
                  key={category.id}
                  onClick={() => {
                    setSelectedCategory(category.id)
                    resetControls()
                  }}
                >
                  <span className="subcategory-number">
                    {category.number}
                  </span>

                  <span>{category.title}</span>

                  <ArrowUpRight size={16} />
                </button>
              ))}
            </div>

            <p className="coming-soon">
              Eight categories.
              <br />
               How did I even discover these?
            </p>
          </section>
        )}
      </section>
    </main>
  )
}

export default Discoveries
