import streamlit as st
from summarizer import resume_texte

st.set_page_config(page_title="IA Résumé de Texte", page_icon="📝", layout="wide")

# CSS personnalisé pour améliorer le design
st.markdown("""
    <style>
    .main-header {
        font-size: 3rem;
        font-weight: bold;
        text-align: center;
        color: #1E88E5;
        margin-bottom: 1rem;
    }
    .stats-box {
        background-color: #f0f2f6;
        padding: 1rem;
        border-radius: 0.5rem;
        margin: 1rem 0;
    }
    </style>
    """, unsafe_allow_html=True)

st.markdown('<h1 class="main-header">📝 IA Résumé de Texte</h1>', unsafe_allow_html=True)
st.write("Collez votre texte ci-dessous pour obtenir un résumé généré par une Intelligence Artificielle.")

# Exemples de textes
exemples = {
    "Vide": "",
    "Intelligence Artificielle": """L'intelligence artificielle (IA) est un domaine de l'informatique qui vise à créer des machines capables d'imiter l'intelligence humaine. Elle englobe diverses techniques, notamment l'apprentissage automatique (machine learning) et l'apprentissage profond (deep learning). Ces technologies sont utilisées dans de nombreux domaines, tels que la reconnaissance vocale, la vision par ordinateur, la traduction automatique et les véhicules autonomes. L'objectif ultime de l'IA est de développer des systèmes capables de raisonner, d'apprendre et de s'adapter à de nouvelles situations, tout comme le font les êtres humains. Cependant, le développement de l'IA soulève également des questions éthiques et sociétales importantes, telles que l'impact sur l'emploi, la protection de la vie privée et les biais algorithmiques.""",
    "Changement Climatique": """Le changement climatique est l'un des défis les plus pressants de notre époque. Les activités humaines, notamment la combustion de combustibles fossiles et la déforestation, ont entraîné une augmentation significative des concentrations de gaz à effet de serre dans l'atmosphère. Cela provoque un réchauffement global qui a des conséquences graves sur notre planète : fonte des glaciers, élévation du niveau de la mer, événements météorologiques extrêmes plus fréquents, et perturbation des écosystèmes. Pour lutter contre ce phénomène, il est essentiel de réduire nos émissions de carbone, de développer des énergies renouvelables, et d'adopter des pratiques durables dans tous les secteurs de l'économie.""",
    "Révolution Numérique": """La révolution numérique a transformé radicalement notre société au cours des dernières décennies. L'avènement d'Internet, des smartphones et des réseaux sociaux a changé notre façon de communiquer, de travailler et de nous divertir. Les entreprises ont dû s'adapter à cette nouvelle réalité en digitalisant leurs processus et en développant de nouveaux modèles économiques. L'économie numérique a créé de nouvelles opportunités, mais aussi de nouveaux défis, notamment en matière de cybersécurité, de protection des données personnelles et de fracture numérique. L'éducation et la formation continue sont devenues essentielles pour permettre à chacun de s'adapter à ce monde en constante évolution."""
}

# Sélecteur d'exemples
col1, col2 = st.columns([3, 1])
with col2:
    exemple_choisi = st.selectbox("📋 Exemples", list(exemples.keys()))

# Zone de texte pour l'entrée utilisateur
texte_input = st.text_area(
    "Entrez le texte à résumer", 
    value=exemples[exemple_choisi],
    height=300,
    help="Collez ou tapez le texte que vous souhaitez résumer"
)

# Paramètres optionnels dans la barre latérale
st.sidebar.header("⚙️ Paramètres")
longueur_max = st.sidebar.slider(
    "Longueur maximale du résumé (mots)", 
    min_value=50, 
    max_value=500, 
    value=130, 
    step=10,
    help="Nombre maximum de mots dans le résumé"
)
longueur_min = st.sidebar.slider(
    "Longueur minimale du résumé (mots)", 
    min_value=10, 
    max_value=100, 
    value=30, 
    step=10,
    help="Nombre minimum de mots dans le résumé"
)

st.sidebar.markdown("---")
st.sidebar.info("💡 **Astuce**: Le modèle fonctionne mieux avec des textes en anglais. Pour le français, les résultats peuvent varier.")

# Afficher les statistiques du texte d'entrée
if texte_input:
    nb_mots_input = len(texte_input.split())
    nb_chars_input = len(texte_input)
    st.markdown(f"""
    <div class="stats-box">
        📊 <strong>Statistiques du texte original:</strong> {nb_mots_input} mots | {nb_chars_input} caractères
    </div>
    """, unsafe_allow_html=True)

# Bouton de résumé
if st.button("✨ Résumer", type="primary", use_container_width=True):
    if texte_input:
        with st.spinner('🔄 Génération du résumé en cours... (Cela peut prendre un peu de temps pour télécharger le modèle la première fois)'):
            try:
                resume = resume_texte(texte_input, max_length=longueur_max, min_length=longueur_min)
                
                if resume.startswith("Erreur") or resume.startswith("Une erreur"):
                    st.error(resume)
                else:
                    st.success("✅ Résumé généré avec succès !")
                    
                    # Afficher le résumé
                    st.subheader("📄 Votre Résumé :")
                    st.write(resume)
                    
                    # Statistiques du résumé
                    nb_mots_resume = len(resume.split())
                    nb_chars_resume = len(resume)
                    taux_compression = (1 - nb_mots_resume / nb_mots_input) * 100 if nb_mots_input > 0 else 0
                    
                    col1, col2, col3 = st.columns(3)
                    with col1:
                        st.metric("Mots", nb_mots_resume)
                    with col2:
                        st.metric("Caractères", nb_chars_resume)
                    with col3:
                        st.metric("Compression", f"{taux_compression:.1f}%")
                    
                    # Bouton pour copier le résumé
                    st.code(resume, language=None)
                    st.caption("💡 Vous pouvez copier le résumé depuis la zone ci-dessus")
                    
            except Exception as e:
                st.error(f"❌ Une erreur est survenue : {e}")
    else:
        st.warning("⚠️ Veuillez entrer du texte à résumer.")

st.markdown("---")
st.caption("🚀 Propulsé par Hugging Face Transformers & Streamlit | Modèle: facebook/bart-large-cnn")

