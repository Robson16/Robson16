import { StyleSheet } from '@react-pdf/renderer'

export const colors = {
  primary: '#111827', // gray-900: títulos, nome, bordas e rótulos em negrito
  body: '#374151', // gray-700: texto principal e bullets (substitui #333333)
  secondary: '#4b5563', // gray-600: parágrafos de apoio, contato e linha de techs
  muted: '#6b7280', // gray-500: subtítulo, empresa, datas e marcadores
} as const

export const styles = StyleSheet.create({
  page: {
    padding: '32 45',
    fontFamily: 'Helvetica',
    fontSize: 10,
    color: colors.body,
    lineHeight: 1.4,
  },
  header: {
    marginBottom: 20,
    alignItems: 'center',
  },
  name: {
    fontSize: 24,
    fontFamily: 'Helvetica-Bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
    color: colors.primary,
  },
  title: {
    fontSize: 12,
    color: colors.muted,
    fontFamily: 'Helvetica-Bold',
    marginBottom: 10,
  },
  summaryList: {
    marginTop: 8,
  },
  bulletTitle: {
    fontFamily: 'Helvetica-Bold',
    color: colors.primary,
  },
  contactRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    fontSize: 9,
    color: colors.secondary,
    gap: 4,
  },
  section: {
    marginTop: 14,
  },
  sectionTitle: {
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    color: colors.primary,
    textTransform: 'uppercase',
    borderBottomWidth: 1.5,
    borderBottomColor: colors.primary,
    paddingBottom: 4,
    marginBottom: 12,
  },
  text: {
    fontSize: 10,
    color: colors.secondary,
  },
  itemBlock: {
    marginBottom: 9,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 4,
  },
  itemTitleContainer: {
    flexDirection: 'column',
  },
  roleTitle: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 12,
    color: colors.primary,
  },
  companyTitle: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 10,
    color: colors.muted,
  },
  itemDate: {
    fontSize: 9,
    color: colors.muted,
    fontFamily: 'Helvetica-Bold',
  },
  bulletPoint: {
    flexDirection: 'row',
    marginBottom: 4,
    paddingLeft: 6,
  },
  bullet: {
    width: 12,
    fontSize: 10,
    color: colors.muted,
  },
  bulletText: {
    flex: 1,
    fontSize: 10,
    color: colors.body,
  },
  expTechLine: {
    fontSize: 9,
    color: colors.secondary,
    marginTop: 4,
    paddingLeft: 6,
  },
  expTechLabel: {
    fontFamily: 'Helvetica-Bold',
    color: colors.primary,
  },
})
