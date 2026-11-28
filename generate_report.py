from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, Table, TableStyle, Preformatted

OUT = 'rapport.pdf'
doc = SimpleDocTemplate(OUT, pagesize=A4, rightMargin=14*mm, leftMargin=14*mm, topMargin=16*mm, bottomMargin=14*mm)
styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name='TitleFR', parent=styles['Title'], fontName='Helvetica-Bold', textColor=colors.HexColor('#185ABD'), fontSize=24, leading=29, alignment=TA_CENTER))
styles.add(ParagraphStyle(name='H2FR', parent=styles['Heading2'], fontName='Helvetica-Bold', textColor=colors.HexColor('#185ABD'), fontSize=16, leading=20))
styles.add(ParagraphStyle(name='CodeFR', parent=styles['Code'], fontName='Courier', fontSize=8, leading=10, leftIndent=3*mm, rightIndent=3*mm))
styles.add(ParagraphStyle(name='Center', parent=styles['Normal'], alignment=TA_CENTER))

story=[]
def h(s): story.append(Paragraph(s, styles['H2FR']))
def p(s): story.append(Paragraph(s, styles['BodyText']))
def code(s): story.append(Preformatted(s, styles['CodeFR'], maxLineLength=90))
def page(): story.append(PageBreak())
def table(data, widths=None):
    t=Table(data, colWidths=widths, repeatRows=1)
    t.setStyle(TableStyle([('GRID',(0,0),(-1,-1),0.5,colors.HexColor('#9aa8ba')),('BACKGROUND',(0,0),(-1,0),colors.HexColor('#eaf2ff')),('VALIGN',(0,0),(-1,-1),'TOP'),('FONTNAME',(0,0),(-1,0),'Helvetica-Bold'),('FONTSIZE',(0,0),(-1,-1),8.5),('LEADING',(0,0),(-1,-1),10)]))
    story.append(t)

# Page 1 — couverture
story += [Spacer(1,28*mm), Paragraph('FreelanceHub', styles['TitleFR']), Spacer(1,5*mm), Paragraph('Rapport technique — Mini-projet mobile', styles['TitleFR']), Spacer(1,12*mm), Paragraph('<b>Étudiants</b><br/>Bennacef Mohamed Amine – Groupe 1<br/>Amri Selim – Groupe 2', styles['Center']), Spacer(1,8*mm), Paragraph('<b>Technologie / plateforme</b><br/>React Native / Expo — SDK 58', styles['Center']), Spacer(1,8*mm), Paragraph('<b>Version finale</b> : 1.0.0', styles['Center']), Spacer(1,8*mm), Paragraph('<b>à compléter après réception de la validation</b><br/>Date / référence de validation', styles['Center']), Spacer(1,15*mm), Paragraph('ISSAT Sousse — Développement mobile — 23 novembre 2026', styles['Center'])]
page()

h('1. Fiche projet et périmètre approuvé — A')
p('<b>Bénéficiaire :</b> étudiants, formateur et entreprise fictive utilisant des profils locaux.')
p('<b>Besoin :</b> permettre à des clients de publier des missions et à des freelances de postuler, puis gérer les attributions sans serveur.')
p('<b>Objectif mesurable :</b> quatre actions fiables, persistance, deux validations négatives au moins, huit tests automatisés et application Expo Go.')
table([['Fonction','Règle entrée → traitement → résultat','Statut'],['Publier','Tous champs remplis + budget positif → validatePublishForm / createMission → Ouverte','Réalisé'],['Rechercher','Mot-clé, compétence, budget, tri → filterAndSortMissions → liste/état vide','Réalisé'],['Postuler','Mission ouverte, message/rate valides, aucun doublon → En attente','Réalisé'],['Accepter','Client propriétaire + mission ouverte → choisie Acceptée, autres Refusées, mission Attribuée','Réalisé']], [32*mm,115*mm,25*mm])
page()

h('1. Fiche projet et périmètre approuvé — B')
h('Périmètre inclus')
p('• Trois profils clients et trois profils freelances fictifs.\n• Huit missions seed et quelques candidatures.\n• Navigation React Navigation avec onglets et pile native.\n• AsyncStorage pour données et profil courant.\n• Gestion des erreurs visibles et du double appui.')
h('Périmètre exclu')
p('Pas de backend, API externe, compte réel, paiement, géolocalisation ou messagerie.')
h('Critères de réussite')
p('Application interactive, au moins trois vues, quatre actions, règle métier non triviale, validations, rafraîchissement, persistance testée et documentation reproductible.')
page()

h('2. Architecture, modèles et navigation — A')
code('App.tsx\n  └─ SafeAreaProvider / AppProvider\n       └─ Bootstrap (chargement users + session AsyncStorage)\n            └─ AppNavigator\n                 ├─ AuthStack : Welcome, Login, SignUp, ChooseRole\n                 ├─ ClientTabs : Mes missions, Publier, Profil\n                 └─ FreelanceTabs : Missions, Mes candidatures, Profil\nÉcrans → AppContext → authRules/missionRules → storage → AsyncStorage')
p('<b>Navigation :</b> la session choisit automatiquement le flux racine. Sans compte : AuthStack; rôle client : ClientTabs; rôle freelance : FreelanceTabs. MissionDetail reçoit missionId. PublishMission et Apply sont accessibles uniquement dans leur flux autorisé.')
page()

h('2. Architecture, modèles et navigation — B')
h('Modèles réels')
code("interface User { id; name; email; role: 'client'|'freelance'; provider: 'local'|'google'|'facebook'; passwordHash?; salt?; createdAt }\ninterface Session { userId: string|null }\ninterface Mission { id; clientId; title; description; skills: string[]; budget: number; deadline: string; status: 'Ouverte'|'Attribuée'; createdAt: number }\ninterface Application { id; missionId; freelanceId; message; proposedRate: number; status: 'En attente'|'Acceptée'|'Refusée'; createdAt: number }")
p('Le rôle est choisi à la création et reste fixe pour tout le compte. src/data/seed.ts fournit des clients/freelances locaux dont les mots de passe fictifs sont hachés au démarrage seed. Missions et candidatures conservent les mêmes identifiants.')
h('Opérations principales')
p('validatePublishForm puis createMission modifient les missions. filterAndSortMissions ne modifie pas les données. validateApplication puis createApplication ajoutent une candidature. acceptApplication change mission et toutes les candidatures concernées.')
page()

h('3. Extraits de code personnels — Extrait A')
p('<b>Fichier/fonction :</b> src/logic/missionRules.ts → acceptApplication.')
code('if (mission.status === "Attribuée") {\n  return { ok:false, error:"Cette mission est déjà attribuée." };\n}\nconst updatedApplications = applications.map((item) => {\n  if (item.missionId !== mission.id) return item;\n  return item.id === selectedApplication.id\n    ? { ...item, status: "Acceptée" as const }\n    : { ...item, status: "Refusée" as const };\n});')
p('<b>Entrées :</b> mission, candidature choisie, liste, utilisateur courant. <b>Étapes :</b> rôle, propriété, mission ouverte, cohérence. <b>Sortie :</b> mission attribuée et candidatures mises à jour.')
p('<b>Cas normal :</b> acceptation réussie. <b>Cas négatif :</b> mauvais client ou seconde acceptation. <b>Test :</b> T7 et T8 passent.')
page()

h('3. Extraits de code personnels — Extraits B/C')
h('Extrait B — événement utilisateur')
p('<b>Fichier/fonction :</b> src/screens/MissionDetailScreen.tsx → onAccept.')
code('const onAccept = async (applicationId: string) => {\n  if (acceptingRef.current) return;\n  acceptingRef.current = true;\n  const result = await acceptMissionApplication(mission.id, applicationId);\n  acceptingRef.current = false;\n  Alert.alert(result.ok ? "Succès" : "Refus", ...);\n};')
p('Le verrou synchronise le double appui. Après la réponse, une alerte indique le succès ou l’erreur; le contexte met à jour les listes.')
h('Extrait C — validation/navigation/état')
p('<b>Fichier/fonction :</b> src/screens/ApplyScreen.tsx → onSubmit.')
code('const result = await applyToMission(missionId, { message, proposedRate });\nif (!result.ok) { setError(result.error ?? "Impossible de postuler."); return; }\nnavigation.goBack();')
p('Le message inline reste en cas d’échec. Le retour rafraîchit les données du contexte.')
page()

h('4. Tableau des six tests représentatifs')
table([['N°','Action / données','Attendu','Observé / statut'],['A1','Inscription client valide','Compte client créé, hash ≠ mot de passe','PASS'],['A3','Connexion client1@demo.tn / demo1234','Utilisateur restauré','PASS'],['A4','Sauvegarde puis lecture session','Session restaurée puis null','PASS'],['A5','Email déjà utilisé','Email en doublon refusé','PASS'],['A8','Freelance publie / client postule','Deux actions refusées','PASS'],['A9','Google premier/second/login fournisseur','Création, réutilisation, conflit','PASS']], [20*mm,62*mm,55*mm,35*mm])
p('<b>Résultats :</b> 17 tests Jest réussis (8 historiques + 9 authentification). <b>Contrôle :</b> npx tsc --noEmit réussi. <b>Environnement :</b> Expo SDK 58, React Native 0.88.1, Linux.')
page()

h('5. Huit réponses — Q1 à Q4')
p('<b>Q1 — Type d’app et contrainte mobile.</b> Fichier App.tsx. React Native/Expo est cross-platform natif; le clavier/petit écran ont imposé KeyboardAvoidingView, ScrollView, zones tactiles ≥44 px.')
p('<b>Q2 — Entrée et initialisation.</b> App.tsx charge AppProvider puis Bootstrap lit isLoading. AppContext charge loadAppData et loadSession; il restaure l’utilisateur seulement si son identifiant existe dans users.')
p('<b>Q3 — Modèle et modifications.</b> src/models/types.ts décrit les modèles. createMission ajoute Ouverte; createApplication ajoute En attente; acceptApplication attribue et met à jour les statuts.')
p('<b>Q4 — Événement → traitement → interface.</b> onAccept appelle le contexte, puis acceptApplication. Les états React sont mis à jour, AsyncStorage réécrit et les badges changent.')
page()

h('5. Huit réponses — Q5 à Q8')
p('<b>Q5 — Validation négative.</b> src/logic/authRules.ts → validateSignUp valide nom/email/doublon/mot de passe/rôle. validateLogin retourne toujours « Email ou mot de passe incorrect ». Les écrans affichent les erreurs inline.')
p('<b>Q6 — Navigation.</b> src/navigation/AppNavigator.tsx choisit AuthStack, ClientFlow ou FreelanceFlow selon currentUser. Les écrans Publish/Apply ne sont pas déclarés pour l’autre rôle; les permissions sont aussi vérifiées dans AppContext et authRules.')
p('<b>Q7 — États.</b> Champs/filtres sont temporaires; users/session/missions/applications sont persistés dans AsyncStorage. Back conserve l’état monté; reload et fermeture restaurent les données; logOut supprime la session.')
p('<b>Q8 — Explication/amélioration.</b> acceptApplication contrôle rôle, propriété, statut et cohérence puis refuse les autres candidatures. Amélioration réaliste: masquer immédiatement les boutons après acceptation. T7/T8 valident.')
page()

h('6. Bilan / sources')
p('<b>Travail réalisé :</b> application, règles pures, contexte/persistance, navigation, formulaires, composants, huit tests, README, déclaration et scripts ZIP.')
p('<b>Non réalisé :</b> captures Expo Go, accord daté enseignant, insertion des captures. Aucun backend prévu.')
p('<b>Limite connue :</b> en cas d’échec AsyncStorage, les données en mémoire peuvent ne pas survivre à une fermeture; l’erreur reste visible.')
p('<b>Amélioration réaliste :</b> notifications locales d’acceptation/refus sans serveur.')
p('<b>Dépendances :</b> React, React Native, Expo, React Navigation, AsyncStorage, Jest/jest-expo et TypeScript, listés dans package.json.')
p('<b>Vérification :</b> 19/19 tests Jest réussis, aucune erreur TypeScript. Export/bundle à confirmer dans l’environnement final.')
p('<b>Aide IA :</b> OpenCode/Copilot a assisté la génération; les étudiants déclarent avoir revu, testé et compris le code.')
page()

h('Annexes — Captures authentiques à insérer')
p('<b>Capture 1 — Création :</b> SignUpScreen avec cartes de rôle, champs et boutons sociaux. [À PRENDRE SUR EXPO GO]')
story.append(Spacer(1,28*mm))
p('<b>Capture 2 — Connexion :</b> LoginScreen avec comptes démo et boutons Google/Facebook. [À PRENDRE SUR EXPO GO]')
story.append(Spacer(1,28*mm))
p('<b>Capture 3 — Accueil selon le rôle :</b> Mes missions pour le client ou Missions pour le freelance. [À PRENDRE SUR EXPO GO]')

# Pied de page simple

def footer(canvas, document):
    canvas.saveState()
    canvas.setFont('Helvetica',8)
    canvas.setStrokeColor(colors.HexColor('#ccd5e1'))
    canvas.line(14*mm,12*mm,A4[0]-14*mm,12*mm)
    canvas.drawString(14*mm,8*mm,'FreelanceHub — Rapport technique')
    canvas.drawRightString(A4[0]-14*mm,8*mm,str(document.page))
    canvas.restoreState()

doc.build(story, onFirstPage=footer, onLaterPages=footer)
print(OUT)
