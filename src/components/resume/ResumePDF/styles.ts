import { StyleSheet } from '@react-pdf/renderer'

export const colors = {
  primary: '#111827',
  body: '#374151',
  secondary: '#4b5563',
  muted: '#6b7280',
} as const

export const styles = StyleSheet.create({
  page: {
    paddingVertical: 26,
    paddingHorizontal: 36,
    fontFamily: 'Helvetica',
    fontSize: 8.5,
    color: colors.body,
    lineHeight: 1.2,
  },
  header: {
    marginBottom: 3,
    alignItems: 'flex-start',
  },
  name: {
    fontSize: 18,
    fontFamily: 'Helvetica-Bold',
    color: colors.primary,
    marginBottom: 12,
  },
  title: {
    fontSize: 9.5,
    fontFamily: 'Helvetica-Bold',
    color: colors.secondary,
    marginBottom: 4,
  },
  contactRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    fontSize: 7.5,
    color: colors.secondary,
    gap: 5,
    marginTop: 1,
  },
  separator: {
    color: colors.muted,
  },
  link: {
    color: colors.secondary,
    textDecoration: 'none',
  },
  section: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    color: colors.primary,
    textTransform: 'uppercase',
    borderBottomWidth: 0.6,
    borderBottomColor: colors.muted,
    paddingBottom: 2,
    marginBottom: 4,
  },
  paragraph: {
    fontSize: 8.25,
    color: colors.body,
  },
  objective: {
    fontSize: 8,
    color: colors.secondary,
    marginTop: 4,
  },
  label: {
    fontFamily: 'Helvetica-Bold',
    color: colors.primary,
  },
  skillRow: {
    marginBottom: 1,
  },
  skillCategory: {
    fontFamily: 'Helvetica-Bold',
    color: colors.primary,
  },
  skillLine: {
    fontSize: 8,
    color: colors.body,
  },
  projectBlock: {
    marginBottom: 4,
  },
  projectLinks: {
    fontSize: 7,
    lineHeight: 1.3,
    marginTop: 2,
  },
  experienceGroup: {
    marginBottom: 5,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 1,
  },
  itemTitle: {
    fontSize: 8.5,
    fontFamily: 'Helvetica-Bold',
    color: colors.primary,
  },
  companyTitle: {
    flex: 1,
    fontSize: 8.5,
    fontFamily: 'Helvetica-Bold',
    color: colors.primary,
  },
  roleBlock: {
    marginTop: 2,
  },
  roleTitle: {
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    color: colors.secondary,
    marginBottom: 1,
  },
  roleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: 8,
  },
  roleDate: {
    flexShrink: 0,
    fontSize: 7.5,
    fontFamily: 'Helvetica-Bold',
    color: colors.muted,
    marginLeft: 8,
  },
  bulletPoint: {
    flexDirection: 'row',
    marginBottom: 1,
    paddingLeft: 3,
  },
  bullet: {
    width: 8,
    fontSize: 8,
    color: colors.muted,
  },
  bulletText: {
    flex: 1,
    fontSize: 8,
    color: colors.body,
  },
  compactExperience: {
    marginTop: 2,
  },
  educationBlock: {
    marginBottom: 3,
  },
  certificationBlock: {
    marginBottom: 3,
  },
  metadata: {
    fontSize: 7.5,
    color: colors.muted,
  },
})
