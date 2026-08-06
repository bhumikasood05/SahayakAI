import shutil
from pathlib import Path

from langchain_community.document_loaders import PyPDFLoader
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from langchain_text_splitters import RecursiveCharacterTextSplitter


# =========================================
# PATHS
# =========================================

BACKEND_DIR = Path(__file__).resolve().parents[1]

PDF_FOLDER = (
    BACKEND_DIR
    / "data"
    / "medical_pdfs"
)

DB_FOLDER = (
    BACKEND_DIR
    / "embeddings"
    / "faiss_db"
)


# =========================================
# FIND PDF FOLDER
# =========================================

def _resolve_pdf_folder():

    candidates = [

        BACKEND_DIR
        / "data"
        / "medical_pdfs",

        BACKEND_DIR.parent
        / "data"
        / "medical_pdfs",

        BACKEND_DIR
        / "app"
        / "data"
        / "medical_pdfs",

        Path("data")
        / "medical_pdfs",

        Path("backend")
        / "data"
        / "medical_pdfs",

    ]

    for candidate in candidates:

        if (
            candidate.exists()
            and any(
                candidate.glob("*.pdf")
            )
        ):

            return candidate

    return candidates[0]


# =========================================
# BUILD VECTOR STORE
# =========================================

def build_vector_store():

    print(
        "\n================================"
    )

    print(
        "SAHAYAKAI VECTOR STORE BUILDING"
    )

    print(
        "================================\n"
    )


    # =====================================
    # FIND PDF FOLDER
    # =====================================

    pdf_folder = (
        _resolve_pdf_folder()
    )

    print(
        "PDF Folder:",
        pdf_folder
    )


    # =====================================
    # CREATE DIRECTORIES
    # =====================================

    pdf_folder.mkdir(
        parents=True,
        exist_ok=True
    )

    DB_FOLDER.mkdir(
        parents=True,
        exist_ok=True
    )


    # =====================================
    # LOAD PDF DOCUMENTS
    # =====================================

    documents = []


    pdf_files = sorted(
        pdf_folder.glob("*.pdf")
    )


    print(
        "\nPDF Files Found:",
        len(pdf_files)
    )


    if not pdf_files:

        print(
            "\nERROR:"
        )

        print(
            "No PDF files found."
        )

        print(
            "Please add medical PDFs to:"
        )

        print(
            pdf_folder
        )

        return


    for pdf_path in pdf_files:

        print(
            "\nLoading:",
            pdf_path.name
        )

        try:

            loader = PyPDFLoader(
                str(pdf_path)
            )

            pdf_documents = (
                loader.load()
            )


            # Document metadata mapping based on real PDF content
            doc_metadata_map = {
                "9789240033986-eng.pdf": {
                    "title": "WHO Guidelines on Integrated Care for Older People (ICOPE)",
                    "organization": "World Health Organization (WHO)",
                    "url": "https://www.who.int/publications/i/item/9789240033986"
                },
                "cardiovascular.pdf": {
                    "title": "Standard Treatment Workflow for Cardiovascular Diseases & Hypertension",
                    "organization": "National Health Mission / WHO South-East Asia",
                    "url": "https://nhm.gov.in/"
                },
                "clinical-management-of-novel-cov.pdf": {
                    "title": "MoHFW Clinical Management Protocol for Severe Acute Respiratory & Viral Infections",
                    "organization": "Ministry of Health and Family Welfare (MoHFW), Govt of India",
                    "url": "https://www.mohfw.gov.in/"
                },
                "diabetes.pdf": {
                    "title": "ICMR Guidelines for Management of Type 2 Diabetes & Metabolic Disorders",
                    "organization": "Indian Council of Medical Research (ICMR)",
                    "url": "https://main.icmr.nic.in/"
                }
            }

            meta_info = doc_metadata_map.get(pdf_path.name, {
                "title": f"Medical Reference - {pdf_path.stem.replace('-', ' ').title()}",
                "organization": "Official Healthcare Resource",
                "url": ""
            })

            # ADD SOURCE METADATA
            for document in pdf_documents:
                document.metadata["source_file"] = pdf_path.name
                document.metadata["title"] = meta_info["title"]
                document.metadata["organization"] = meta_info["organization"]
                document.metadata["url"] = meta_info["url"]
                document.metadata["document_type"] = "medical_reference"


            documents.extend(
                pdf_documents
            )


            print(
                "Pages Loaded:",
                len(pdf_documents)
            )


        except Exception as e:

            print(
                "\nError loading PDF:",
                pdf_path.name
            )

            print(
                e
            )


    print(
        "\nTotal Pages Loaded:",
        len(documents)
    )


    if not documents:

        print(
            "No documents loaded."
        )

        return


    # =====================================
    # TEXT CLEANING
    # =====================================

    cleaned_documents = []


    for document in documents:

        text = (
            document.page_content
            .replace(
                "\x00",
                " "
            )
            .strip()
        )


        # Ignore very small pages
        # that usually contain
        # headers or useless text.

        if len(text) < 100:

            continue


        document.page_content = text

        cleaned_documents.append(
            document
        )


    print(
        "Useful Pages After Cleaning:",
        len(cleaned_documents)
    )


    # =====================================
    # SPLIT INTO CHUNKS
    # =====================================

    splitter = (
        RecursiveCharacterTextSplitter(

            chunk_size=700,

            chunk_overlap=100,

            separators=[

                "\n\n",

                "\n",

                ". ",

                " ",

                ""

            ]

        )
    )


    chunks = (
        splitter.split_documents(
            cleaned_documents
        )
    )


    print(
        "Total Chunks Created:",
        len(chunks)
    )


    if not chunks:

        print(
            "No chunks created."
        )

        return


    # =====================================
    # ADD CHUNK METADATA
    # =====================================

    for index, chunk in enumerate(
        chunks
    ):

        chunk.metadata[
            "chunk_id"
        ] = index


    # =====================================
    # LOAD EMBEDDING MODEL
    # =====================================

    print(
        "\nLoading Embedding Model..."
    )


    embeddings = (
        HuggingFaceEmbeddings(

            model_name=(
                "sentence-transformers/"
                "all-MiniLM-L6-v2"
            )

        )
    )


    print(
        "Embedding Model Loaded"
    )


    # Ensure DB Folder exists
    DB_FOLDER.mkdir(
        parents=True,
        exist_ok=True
    )


    # =====================================
    # CREATE NEW FAISS DATABASE
    # =====================================

    print(
        "\nCreating New FAISS Database..."
    )


    vector_db = (
        FAISS.from_documents(

            chunks,

            embeddings

        )
    )


    # =====================================
    # SAVE DATABASE
    # =====================================

    print(
        "\nSaving FAISS Database..."
    )


    vector_db.save_local(
        str(DB_FOLDER)
    )


    print(
        "\n================================"
    )

    print(
        "FAISS DATABASE CREATED SUCCESSFULLY"
    )

    print(
        "================================"
    )

    print(
        "Location:",
        DB_FOLDER
    )

    print(
        "Total Chunks:",
        len(chunks)
    )


# =========================================
# RUN SCRIPT
# =========================================

if __name__ == "__main__":

    build_vector_store()