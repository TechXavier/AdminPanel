export const saveTiers = async (newTier, setTiers, tiers, setVisible, setNewTier) => {
  console.log('➡️ Save request started', newTier)

  const queues = Array.isArray(newTier.queue) ? newTier.queue : []

  if (queues.length === 0) {
    return { success: false, message: 'Please select at least one queue' }
  }

  try {
    for (const q of queues) {
      const row = {
        queue: q,
        agent: newTier.agent,
        level: newTier.level,
        position: newTier.position,
        '8x8ID': newTier['8x8ID'],
      }

      const response = await fetch('http://localhost:5174/tiers/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(row),
      })

      const result = await response.json()

      if (!response.ok) {
        console.error('❌ Add failed:', result)
        return {
          success: false,
          message: result.error || 'Failed to save tier',
        }
      }
    }

    // ✅ Only runs if ALL rows succeed
    setVisible(false)
    setNewTier({
      queue: '',
      agent: '',
      level: 0,
      position: 0,
      '8x8ID': '',
    })

    return {
      success: true,
      message: 'Tier saved successfully',
    }
  } catch (err) {
    console.error('🔥 ERROR while saving:', err)
    return {
      success: false,
      message: 'Server error while saving tier',
    }
  }
}

export const deleteTiers = async (deleteForm, setTiers, tiers, setDeleteVisible, setDeleteForm) => {
  if (!deleteForm.queue || !deleteForm.agent) {
    return { success: false, message: 'Select agent and queue first' }
  }

  try {
    const response = await fetch('http://localhost:5174/tiers/delete', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(deleteForm),
    })

    const result = await response.json()

    if (!response.ok) {
      console.error('❌ Delete failed:', result)
      return {
        success: false,
        message: result.error || 'Failed to delete tier',
      }
    }

    // ✅ Update UI only on success
    // setTiers(tiers.filter((t) => !(t.agent === deleteForm.agent && t.queue === deleteForm.queue)))

    setDeleteVisible(false)
    setDeleteForm({ agent: '', queue: '' })

    return {
      success: true,
      message: 'Tier deleted successfully',
    }
  } catch (err) {
    console.error('🔥 ERROR while deleting:', err)
    return {
      success: false,
      message: 'Server error while deleting tier',
    }
  }
}
