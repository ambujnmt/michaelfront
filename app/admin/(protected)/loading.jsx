import { FormSkeleton } from '@/app/components/admin/LoadState'

// Route-transition fallback: same skeleton look as the in-page loaders,
// so navigating between admin modules never flashes empty content.
export default function AdminLoading() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <FormSkeleton fields={4} />
      <FormSkeleton fields={2} title={false} />
    </div>
  )
}
