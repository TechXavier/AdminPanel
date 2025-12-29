import React, { useEffect, useState } from 'react'
import Select from 'react-select'
import { saveTiers, deleteTiers } from '../utils/save&delTiers'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
  CFormInput,
  CPagination,
  CPaginationItem,
  CButton,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
} from '@coreui/react'

const Dashboard = () => {
  const [tiers, setTiers] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10
  const maxVisiblePages = 20

  const [visible, setVisible] = useState(false)

  const [newTier, setNewTier] = useState({
    queue: '',
    agent: '',
    level: 0,
    position: 0,
    '8x8ID': '',
  })
  const [deleteVisible, setDeleteVisible] = useState(false)
  const [deleteForm, setDeleteForm] = useState({
    agent: '',
    queue: '',
  })
  const [errors, setErrors] = useState({
    agent: '',
    queue: '',
  })
  const validateForm = () => {
    let valid = true
    let newErrors = { agent: '', queue: '' }

    if (!newTier.agent) {
      newErrors.agent = 'Agent name is required'
      valid = false
    }

    if (!newTier.queue || newTier.queue.length === 0) {
      newErrors.queue = 'At least one queue must be selected'
      valid = false
    }
    if (newTier.queue && newTier.queue.length > 10) {
      newErrors.queue = 'You can select a maximum of 10 queues only'
      valid = false
    }

    setErrors(newErrors)
    return valid
  }
  const [showDeletePopup, setShowDeletePopup] = useState(false)

  const agentOptions = Array.from(new Set(tiers.map((t) => t.agent))).map((a) => ({
    value: a,
    label: a,
  }))

  const getQueuesForAgent = (agent) => {
    return Array.from(new Set(tiers.filter((t) => t.agent === agent).map((t) => t.queue))).map(
      (q) => ({ value: q, label: q }),
    )
  }
  const [toast, setToast] = useState({
    visible: false,
    message: '',
    type: 'success', // success | error
  })
  const showToast = (message, type = 'success') => {
    setToast({ visible: true, message, type })

    setTimeout(() => {
      setToast({ visible: false, message: '', type })
    }, 2000) // ⏱ 2 seconds
  }
  const fetchTiers = async () => {
    try {
      console.log('🔄 Fetching tiers from /api/tiers')

      const response = await fetch('/api/tiers', {
        method: 'GET',
        cache: 'no-store', // 🚫 disable browser cache
        headers: {
          'Cache-Control': 'no-cache',
          Pragma: 'no-cache',
        },
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()

      if (data && Array.isArray(data.data)) {
        // 🔥 force React re-render by new array reference
        setTiers([...data.data])
        console.log('✅ Tiers updated:', data.data.length)
      } else {
        console.warn('⚠️ Unexpected tiers response:', data)
      }
    } catch (err) {
      console.error('❌ Failed to fetch tiers:', err)
    }
  }

  useEffect(() => {
    fetchTiers()
  }, [])

  const filteredTiers = tiers.filter((item) => {
    const term = searchTerm.toLowerCase()

    return item.agent?.toLowerCase().includes(term) || item.queue?.toLowerCase().includes(term)
  })

  // Generate unique Queue & Agent options dynamically
  const queueOptions = Array.from(new Set(tiers.map((t) => t.queue))).map((q) => ({
    value: q,
    label: q,
  }))

  const roundedSelectStyles = {
    control: (base, state) => ({
      ...base,
      borderRadius: '999px',
      padding: '4px 6px',
      minHeight: '48px',
      backgroundColor: 'var(--cui-input-bg)',
      borderColor: state.isFocused ? 'var(--cui-primary)' : 'var(--cui-border-color)',
      boxShadow: 'none',
      // overflow: 'visible',              // ✅ CLIP CHIPS
      alignItems: 'center',
      '&:hover': {
        borderColor: 'var(--cui-primary)',
      },
    }),

    singleValue: (base) => ({
      ...base,
      color: 'var(--cui-body-color)',
      opacity: 1, // ✅ IMPORTANT (fix invisible text)
    }),

    input: (base) => ({
      ...base,
      color: 'var(--cui-body-color)',
    }),

    placeholder: (base) => ({
      ...base,
      color: 'var(--cui-text-muted)',
    }),

    menu: (base) => ({
      ...base,
      backgroundColor: 'var(--cui-body-bg)',
      color: 'var(--cui-body-color)',
      borderRadius: '12px',
      zIndex: 1050,
    }),

    option: (base, state) => ({
      ...base,
      backgroundColor: state.isSelected
        ? 'var(--cui-primary)'
        : state.isFocused
          ? 'var(--cui-tertiary-bg)'
          : 'transparent',
      color: state.isSelected ? '#fff' : 'var(--cui-body-color)',
      cursor: 'pointer',
    }),

    valueContainer: (base) => ({
      ...base,
      flexWrap: 'nowrap',
      overflowX: 'auto',
      scrollbarWidth: 'thin', // Firefox
      msOverflowStyle: 'auto',
    }),
    dropdownIndicator: (base) => ({
      ...base,
      paddingRight: '12px',
      color: 'var(--cui-body-color)',
    }),
    multiValue: (base) => ({
      ...base,
      flexShrink: 0,
      backgroundColor: 'var(--cui-tertiary-bg)',
      borderRadius: '999px',
      // padding: '2px 6px',
    }),

    multiValueLabel: (base) => ({
      ...base,
      color: 'var(--cui-body-color)',
      fontSize: '13px',
    }),

    multiValueRemove: (base) => ({
      ...base,
      borderRadius: '50%',
      ':hover': {
        backgroundColor: 'var(--cui-danger)',
        color: '#fff',
      },
    }),
  }

  const indexOfLastItem = currentPage * itemsPerPage
  const indexOfFirstItem = indexOfLastItem - itemsPerPage
  const currentItems = filteredTiers.slice(indexOfFirstItem, indexOfLastItem)
  const totalPages = Math.ceil(filteredTiers.length / itemsPerPage)
  const getVisiblePages = () => {
    if (totalPages <= maxVisiblePages) return Array.from({ length: totalPages }, (_, i) => i + 1)

    let startPage = Math.max(2, currentPage - Math.floor(maxVisiblePages / 2 - 1))
    let endPage = startPage + maxVisiblePages - 3

    if (endPage > totalPages - 1) {
      endPage = totalPages - 1
      startPage = endPage - maxVisiblePages + 3
    }

    const pages = [1]
    if (startPage > 2) pages.push('...')
    for (let i = startPage; i <= endPage; i++) pages.push(i)
    if (endPage < totalPages - 1) pages.push('...')
    pages.push(totalPages)

    return pages
  }

  const handlePageClick = (page) => {
    if (page === '...' || page === currentPage) return
    setCurrentPage(page)
  }
  const highlightMatch = (label, inputValue) => {
    if (!inputValue) return label

    const regex = new RegExp(`(${inputValue})`, 'gi')
    return label.replace(regex, "<strong style='color:var(--cui-primary, #6f42c1);'>$1</strong>")
  }

  return (
    <>
      <CRow className="m-0">
        <CCol xs={12} className="p-0">
          <div className="mb-3 d-flex gap-2">
            <CButton
              color="primary"
              size="sm"
              variant="outline"
              style={{
                borderRadius: '30px',
                padding: '4px 24px',
                fontSize: '14px',
                fontWeight: 500,
              }}
              onClick={() => {
                setErrors({ agent: '', queue: '' })
                setNewTier({
                  queue: '',
                  agent: '',
                  level: 0,
                  position: 0,
                  '8x8ID': '',
                })
                setVisible(true) // ← Open modal
              }}
            >
              ＋ Add
            </CButton>

            <CButton
              color="danger"
              size="sm"
              variant="outline"
              style={{
                borderRadius: '30px',
                padding: '4px 14px',
                fontSize: '14px',
                fontWeight: 500,
              }}
              // onClick={() => setDeleteVisible({ queue: '', agent: '' })}
              onClick={() => {
                setDeleteVisible(true) // Set to true, not an object
                setDeleteForm({ queue: '', agent: '' })
                setErrors({ agent: '', queue: '' }) // Reset errors
              }}
            >
              ❌ Delete
            </CButton>
          </div>

          <CCard className="mb-4 dashboard-card">
            <CCardHeader>
              <CRow className="align-items-center">
                <CCol>
                  <strong>Agent Queue List</strong>
                  <span className="ms-2 text-muted">
                    (Showing {indexOfFirstItem + 1}-
                    {Math.min(indexOfLastItem, filteredTiers.length)} of {filteredTiers.length}{' '}
                    results)
                  </span>
                </CCol>

                <CCol xs="auto">
                  <CFormInput
                    type="text"
                    placeholder="Search Agent Or Queue..."
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value)
                      setCurrentPage(1)
                    }}
                  />
                </CCol>
              </CRow>
            </CCardHeader>

            <CCardBody className="p-0 card-body-flex">
              <div className="dashboard-wrapper">
                <div className="table-scroll">
                  <CTable align="middle" className="mb-3 border w-100" hover responsive>
                    <CTableHead className="table-head-dark">
                      <CTableRow>
                        <CTableHeaderCell>Queue</CTableHeaderCell>
                        <CTableHeaderCell>Agent</CTableHeaderCell>
                        <CTableHeaderCell>Level</CTableHeaderCell>
                        <CTableHeaderCell>Position</CTableHeaderCell>
                        <CTableHeaderCell>8x8ID</CTableHeaderCell>
                      </CTableRow>
                    </CTableHead>
                    <CTableBody>
                      {currentItems.length > 0 ? (
                        currentItems.map((item, index) => (
                          <CTableRow key={index}>
                            <CTableDataCell>{item.queue}</CTableDataCell>
                            <CTableDataCell>
                              {item.agent?.replace(/^Agent-/, '').replace(/\./g, ' ')}
                            </CTableDataCell>
                            <CTableDataCell>{item.level}</CTableDataCell>
                            <CTableDataCell>{item.position}</CTableDataCell>
                            <CTableDataCell>{item['8x8ID']}</CTableDataCell>
                          </CTableRow>
                        ))
                      ) : (
                        <CTableRow>
                          <CTableDataCell colSpan="5" className="text-center">
                            No results found
                          </CTableDataCell>
                        </CTableRow>
                      )}
                    </CTableBody>
                  </CTable>
                </div>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div
                  className="pagination-wrapper"
                  style={{ overflowX: 'auto', paddingBottom: '10px' }}
                >
                  {/* Page navigation */}
                  <CPagination align="center" aria-label="Page navigation" className="mb-2">
                    <CPaginationItem
                      disabled={currentPage === 1}
                      onClick={() => handlePageClick(currentPage - 1)}
                    >
                      Previous
                    </CPaginationItem>

                    {getVisiblePages().map((page, index) => (
                      <CPaginationItem
                        key={index}
                        active={page === currentPage}
                        onClick={() => handlePageClick(page)}
                        disabled={page === '...'}
                      >
                        {page}
                      </CPaginationItem>
                    ))}

                    <CPaginationItem
                      disabled={currentPage === totalPages}
                      onClick={() => handlePageClick(currentPage + 1)}
                    >
                      Next
                    </CPaginationItem>
                  </CPagination>

                  {/* Page selector for large datasets */}
                  {totalPages > 50 && (
                    <div className="goto-page-box d-flex align-items-center justify-content-center gap-2 mt-2">
                      <span className="text-muted">Go to page:</span>

                      <CFormInput
                        type="number"
                        min="1"
                        max={totalPages}
                        style={{ width: '80px' }}
                        value={currentPage}
                        onChange={(e) => {
                          const page = parseInt(e.target.value)
                          if (page >= 1 && page <= totalPages) {
                            setCurrentPage(page)
                          }
                        }}
                        onBlur={(e) => {
                          let page = parseInt(e.target.value)
                          if (page < 1) page = 1
                          if (page > totalPages) page = totalPages
                          setCurrentPage(page)
                        }}
                      />

                      <span className="text-muted">of {totalPages}</span>
                    </div>
                  )}
                </div>
              )}
            </CCardBody>
          </CCard>

          {/* ADD MODAL */}
          <CModal
            visible={visible}
            onClose={() => setVisible(false)}
            backdrop="static"
            className="custom-modal"
          >
            <CModalHeader className="modal-header">
              <CModalTitle>Add New Queue</CModalTitle>
            </CModalHeader>

            <CModalBody className="modal-body">
              {/* 🔹 Agent FIRST */}
              <label className="custom-label">Agent</label>
              <Select
                isSearchable
                options={agentOptions}
                className="mb-3"
                placeholder="Search or select agent..."
                styles={roundedSelectStyles}
                onChange={(selected) => {
                  setNewTier({ ...newTier, agent: selected.value })
                }}
                formatOptionLabel={(option, { inputValue }) => (
                  <span
                    dangerouslySetInnerHTML={{
                      __html: highlightMatch(option.label, inputValue),
                    }}
                  />
                )}
              />
              {errors.agent && <div className="text-danger mb-3">{errors.agent}</div>}

              {/* 🔹 Queue SECOND */}
              <label className="custom-label">Queue</label>
              <Select
                isMulti
                isSearchable
                options={queueOptions}
                className="mb-3"
                placeholder="Search or select queue..."
                styles={roundedSelectStyles}
                onChange={(selected) => {
                  const values = selected.map((o) => o.value)
                  setNewTier({ ...newTier, queue: values })
                }}
                formatOptionLabel={(option, { inputValue }) => (
                  <span
                    dangerouslySetInnerHTML={{
                      __html: highlightMatch(option.label, inputValue),
                    }}
                  />
                )}
              />
              {errors.queue && <div className="text-danger mb-3">{errors.queue}</div>}

              <label className="custom-label">Level</label>
              <CFormInput
                className="mb-3 custom-input"
                // label="Level"
                type="number"
                min="0"
                value={newTier.level || 0}
                onChange={(e) => setNewTier({ ...newTier, level: e.target.value })}
              />

              <label className="custom-label">Position</label>
              <CFormInput
                className="mb-3 custom-input"
                value={newTier.position || 0}
                // label="Position"
                type="number"
                min="0"
                onChange={(e) => setNewTier({ ...newTier, position: e.target.value })}
              />
            </CModalBody>

            <CModalFooter className="modal-footer">
              <CButton
                className="custom-cancel"
                color="secondary"
                onClick={() => setVisible(false)}
              >
                Cancel
              </CButton>
              <CButton
                className="custom-save"
                color="primary"
                onClick={async () => {
                  if (!validateForm()) return

                  const result = await saveTiers(newTier, setTiers, tiers, setVisible, setNewTier)

                  if (result.success) {
                    // ✅ Create rows locally (THIS WAS MISSING)
                    const newRows = newTier.queue.map((q) => ({
                      queue: q,
                      agent: newTier.agent,
                      level: newTier.level,
                      position: newTier.position,
                      '8x8ID': q, // or queueExtension if you prefer
                    }))

                    // ✅ Optimistic UI update
                    setTiers((prev) => [...newRows, ...prev])

                    // Background refresh (sync with backend)
                    setTimeout(() => {
                      fetchTiers()
                    }, 1500)
                  }

                  showToast(result.message, result.success ? 'success' : 'error')
                }}
              >
                Save
              </CButton>
            </CModalFooter>
          </CModal>

          <CModal
            visible={deleteVisible}
            onClose={() => {
              setDeleteVisible(false)
              setShowDeletePopup(false)
            }}
            backdrop="static"
            className="delete-modal"
          >
            <CModalHeader className="modal-header">
              <CModalTitle>Delete Tier</CModalTitle>
            </CModalHeader>

            <CModalBody className="modal-body">
              {/* AGENT SELECT */}
              <label className="custom-label">Agent</label>
              <Select
                isSearchable
                options={agentOptions}
                className="mb-3 delete-select"
                styles={roundedSelectStyles}
                classNamePrefix="select"
                placeholder="Search or select agent..."
                onChange={(selected) => {
                  setDeleteForm({ agent: selected?.value || '', queue: '' })
                  setErrors({ agent: '', queue: '' })
                }}
              />
              {errors.agent && <div className="text-danger mb-2">{errors.agent}</div>}
              {/* QUEUE SELECT */}
              <label className="custom-label">Queue</label>
              <Select
                isSearchable
                isDisabled={!deleteForm.agent}
                options={getQueuesForAgent(deleteForm.agent)}
                className="mb-3 delete-select"
                styles={roundedSelectStyles}
                classNamePrefix="select"
                placeholder={deleteForm.agent ? 'Search or select queue...' : 'Select agent first'}
                onChange={(selected) => {
                  setDeleteForm({ ...deleteForm, queue: selected?.value || '' })
                  setErrors((prev) => ({ ...prev, queue: '' }))
                }}
              />
              {errors.queue && <div className="text-danger mb-2">{errors.queue}</div>}
            </CModalBody>

            <CModalFooter className="modal-footer">
              <CButton
                color="secondary"
                style={{ borderRadius: '999px', padding: '6px 20px' }}
                onClick={() => {
                  setDeleteVisible(false)
                  setShowDeletePopup(false)
                }}
              >
                Cancel
              </CButton>

              <CButton
                color="danger"
                style={{ borderRadius: '999px', padding: '6px 20px' }}
                onClick={() => {
                  // Validate before showing popup
                  const validationErrors = {}

                  if (!deleteForm.agent) {
                    validationErrors.agent = 'Agent is required'
                  }

                  if (!deleteForm.queue) {
                    validationErrors.queue = 'Queue is required'
                  }

                  if (Object.keys(validationErrors).length > 0) {
                    setErrors(validationErrors)
                    return // Don't show popup if validation fails
                  }

                  setShowDeletePopup(true)
                }}
              >
                Delete
              </CButton>
            </CModalFooter>

            {/* Confirmation Popup */}
            {showDeletePopup && (
              <div className="delete-popup-overlay">
                <div className="delete-popup">
                  <h5>Confirm Delete</h5>
                  <p>Are you sure you want to delete this record?</p>

                  <div className="btn-group">
                    <button className="btn-cancel" onClick={() => setShowDeletePopup(false)}>
                      Cancel
                    </button>

                    <button
                      className="btn-delete"
                      onClick={async () => {
                        const result = await deleteTiers(
                          deleteForm,
                          setTiers,
                          tiers,
                          setDeleteVisible,
                          setDeleteForm,
                        )

                        showToast(result.message, result.success ? 'success' : 'error')
                        console.log('Delete result:', result)
                        if (result.success) {
                          //await fetchTiers()
                          setTimeout(() => {
                            fetchTiers()
                          }, 1500)
                        }

                        setShowDeletePopup(false)
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            )}
          </CModal>
        </CCol>
      </CRow>
      {toast.visible && <div className={`toast-popup ${toast.type}`}>{toast.message}</div>}
    </>
  )
}

export default Dashboard
