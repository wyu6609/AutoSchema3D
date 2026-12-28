// Typed attributes and subarrays can share backing storage. Post each
// ArrayBuffer just once and use the same inventory to measure the payload.
export function inventory(value) {
  const buffers = new Set()
  function collect(v) {
    if (!v || typeof v !== 'object') return
    if (ArrayBuffer.isView(v)) buffers.add(v.buffer)
    else if (v instanceof ArrayBuffer) buffers.add(v)
    else for (const child of Object.values(v)) collect(child)
  }
  collect(value)
  const transfer = [...buffers]
  const bytes = transfer.reduce((n, buffer) => n + buffer.byteLength, 0)
  return {transfer, bytes}
}

export function restoreStage(record, revision, kind) {
  if (!record || record.revision !== revision || !record.bytes) return null
  const {value} = record
  if (kind === 'mechanics') {
    if (value?.guard !== false || !value.common?.length || !value.internals?.length) return null
    for (const batch of [...value.common, ...value.internals]) {
      if (!batch.xyz?.length || batch.xyz.length !== batch.normals?.length ||
          batch.xyz.length !== batch.rgb?.length || !batch.index?.length ||
          !batch.pieces?.length || !batch.center || !Number.isFinite(batch.radius)) return null
    }
  } else if (!value?.chassis?.parts?.length || !value.power?.batches?.['Input shaft']) {
    return null
  }
  const payload = inventory(value)
  return payload.bytes === record.bytes ? {value, ...payload} : null
}
