import { getAllCertificationsAdmin } from '@/lib/admin-queries'
import {
  createCertificationAction,
  updateCertificationAction,
  deleteCertificationAction,
  toggleCertificationPublishedAction,
  reorderCertificationsAction,
} from '@/actions/admin'
import CollectionManager from '@/components/admin/CollectionManager'

export const dynamic = 'force-dynamic'

export default async function AdminCertificationsPage() {
  const rows = await getAllCertificationsAdmin()
  return (
    <CollectionManager
      moduleLabel="Module 06 · Credentials"
      title="Certifications"
      subtitle="Upload certificate images to Vercel Blob so links never expire."
      singularName="Certification"
      primaryField="title"
      secondaryField="issuer"
      badgeField="issuedDate"
      initialItems={rows}
      defaults={{
        title: '',
        issuer: '',
        issuedDate: '',
        description: '',
        imageUrl: '',
        credentialUrl: '',
        category: 'Certification',
        featured: false,
      }}
      fields={[
        { name: 'title', label: 'Title *', type: 'text', required: true },
        { name: 'issuer', label: 'Issuer *', type: 'text', required: true, placeholder: 'CertoMeter' },
        { name: 'issuedDate', label: 'Issued Date *', type: 'text', required: true, placeholder: 'Issued Apr 2026' },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'imageUrl', label: 'Certificate Image', type: 'image', folder: 'certifications' },
        { name: 'credentialUrl', label: 'Credential URL', type: 'url', placeholder: 'https://...' },
        { name: 'category', label: 'Category', type: 'text', placeholder: 'Certification' },
        { name: 'featured', label: 'Featured', type: 'checkbox' },
      ]}
      onCreate={createCertificationAction}
      onUpdate={updateCertificationAction}
      onDelete={deleteCertificationAction}
      onTogglePublished={toggleCertificationPublishedAction}
      onReorder={reorderCertificationsAction}
    />
  )
}
