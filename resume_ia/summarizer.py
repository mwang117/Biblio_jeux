from transformers import pipeline
import re

# Cache global pour le modèle
_summarizer_cache = None

def get_summarizer():
    """
    Récupère ou initialise le pipeline de summarization (avec cache).
    """
    global _summarizer_cache
    if _summarizer_cache is None:
        # Utilisation de 'facebook/bart-large-cnn' - excellent pour l'anglais
        # Pour le français, on pourrait utiliser 'plguillou/t5-base-fr-sum-cnndm'
        _summarizer_cache = pipeline("summarization", model="facebook/bart-large-cnn")
    return _summarizer_cache

def split_text_into_chunks(texte, max_chunk_length=1000):
    """
    Divise un texte long en chunks plus petits pour éviter de dépasser
    la limite de tokens du modèle.
    """
    # Diviser par phrases pour garder la cohérence
    sentences = re.split(r'(?<=[.!?])\s+', texte)
    chunks = []
    current_chunk = ""
    
    for sentence in sentences:
        if len(current_chunk) + len(sentence) <= max_chunk_length:
            current_chunk += sentence + " "
        else:
            if current_chunk:
                chunks.append(current_chunk.strip())
            current_chunk = sentence + " "
    
    if current_chunk:
        chunks.append(current_chunk.strip())
    
    return chunks

def resume_texte(texte, max_length=130, min_length=30):
    """
    Résume un texte donné en utilisant un modèle pré-entraîné.
    Gère automatiquement les textes longs en les divisant en chunks.
    
    Args:
        texte (str): Le texte à résumer
        max_length (int): Longueur maximale du résumé
        min_length (int): Longueur minimale du résumé
    
    Returns:
        str: Le texte résumé
    """
    try:
        if not texte or len(texte.strip()) == 0:
            return "Erreur : Le texte est vide."
        
        # Récupérer le modèle (avec cache)
        summarizer = get_summarizer()
        
        # Si le texte est très long, le diviser en chunks
        if len(texte) > 1000:
            chunks = split_text_into_chunks(texte, max_chunk_length=1000)
            summaries = []
            
            for chunk in chunks:
                if len(chunk.strip()) > 50:  # Ignorer les chunks trop courts
                    summary = summarizer(
                        chunk, 
                        max_length=max_length, 
                        min_length=min(min_length, len(chunk.split())//2),
                        do_sample=False,
                        truncation=True
                    )
                    summaries.append(summary[0]['summary_text'])
            
            # Combiner les résumés
            combined_summary = " ".join(summaries)
            
            # Si le résumé combiné est encore trop long, le résumer à nouveau
            if len(combined_summary.split()) > max_length:
                final_summary = summarizer(
                    combined_summary,
                    max_length=max_length,
                    min_length=min_length,
                    do_sample=False,
                    truncation=True
                )
                return final_summary[0]['summary_text']
            
            return combined_summary
        else:
            # Texte court, résumé direct
            summary = summarizer(
                texte, 
                max_length=max_length, 
                min_length=min_length, 
                do_sample=False,
                truncation=True
            )
            return summary[0]['summary_text']
            
    except Exception as e:
        return f"Une erreur est survenue lors du résumé : {str(e)}"

if __name__ == "__main__":
    texte_exemple = """
    L'intelligence artificielle (IA) est un domaine de l'informatique qui vise à créer des machines capables d'imiter l'intelligence humaine. 
    Elle englobe diverses techniques, notamment l'apprentissage automatique (machine learning) et l'apprentissage profond (deep learning). 
    Ces technologies sont utilisées dans de nombreux domaines, tels que la reconnaissance vocale, la vision par ordinateur, la traduction automatique et les véhicules autonomes. 
    L'objectif ultime de l'IA est de développer des systèmes capables de raisonner, d'apprendre et de s'adapter à de nouvelles situations, tout comme le font les êtres humains.
    Cependant, le développement de l'IA soulève également des questions éthiques et sociétales importantes, telles que l'impact sur l'emploi, la protection de la vie privée et les biais algorithmiques.
    """
    print("Texte original :")
    print(texte_exemple)
    print("\nRésumé :")
    print(resume_texte(texte_exemple))
