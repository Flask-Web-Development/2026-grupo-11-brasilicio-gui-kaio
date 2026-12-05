from sqlalchemy import select
from datetime import datetime, timezone
from pathlib import Path
from uuid import UUID

from backend.database import SessionLocal, create_db

from backend.models.user import User, Role
from backend.models.post import Post, Status
from backend.models.tag import Tag
from backend.models.post_tag import PostTag
from backend.models.image import Image
from backend.models.post_image import PostImage, UsageType
from backend.models.ombudsman_question import (
    OmbudsmanQuestion,
    Status as OmbudsmanStatus,
    Type as OmbudsmanType,
)
from backend.models.ombudsman_message import OmbudsmanMessage

# Usuários de demonstração.
# Para logar como eles pelo SUAP/matrícula, troque os IDs pelas matrículas reais.
# (O login por matrícula valida a senha no SUAP; o seed só cria o registro local.)
TEST_STUDENT_ID = "20241144010000"  # Daniel Aguiar (STUDENT)
TEST_ADMIN_ID = "20241144010099"    # Alisson Medeiros (ADMIN)

TEST_TAG_IDS = {
    "Editais": UUID("10000000-0000-0000-0000-000000000011"),
    "Monitoria": UUID("10000000-0000-0000-0000-000000000012"),
    "Ensino": UUID("10000000-0000-0000-0000-000000000013"),
    "Eventos": UUID("10000000-0000-0000-0000-000000000014"),
    "Pesquisa e Extensão": UUID("10000000-0000-0000-0000-000000000015"),
    "Informática": UUID("10000000-0000-0000-0000-000000000016"),
}

TEST_POST_IDS = {
    "inscricoes-abertas-monitoria-2027-1": UUID("20000000-0000-0000-0000-000000000011"),
    "feira-de-projetos-integradores-informatica": UUID("20000000-0000-0000-0000-000000000012"),
}

TEST_IMAGE_IDS = {
    "capa-monitoria": UUID("50000000-0000-0000-0000-000000000011"),
    "imagem-feira-projetos": UUID("50000000-0000-0000-0000-000000000012"),
}
SEED_IMAGES_DIR = Path(__file__).resolve().parent / "seed_images"

TEST_QUESTION_ID = UUID("30000000-0000-0000-0000-000000000011")
TEST_MESSAGE_ID = UUID("40000000-0000-0000-0000-000000000011")

# IDs/títulos de versões anteriores do seed (limpos ao criar e ao remover)
LEGACY_TAG_IDS = [
    UUID("10000000-0000-0000-0000-000000000001"),
    UUID("10000000-0000-0000-0000-000000000002"),
    UUID("10000000-0000-0000-0000-000000000003"),
]
LEGACY_POST_IDS = [
    UUID("20000000-0000-0000-0000-000000000001"),
    UUID("20000000-0000-0000-0000-000000000002"),
    UUID("20000000-0000-0000-0000-000000000003"),
]
LEGACY_QUESTION_ID = UUID("30000000-0000-0000-0000-000000000001")
LEGACY_MESSAGE_ID = UUID("40000000-0000-0000-0000-000000000001")


def image_path(image_id: UUID) -> str:
    # mesmo formato usado pelo upload (create_uploaded_image)
    return f"/api/backend/images/{image_id}/content"


def load_seed_image(name: str) -> bytes:
    file = SEED_IMAGES_DIR / f"{name}.jpg"
    if not file.exists():
        raise FileNotFoundError(f"Imagem do seed não encontrada: {file}")
    return file.read_bytes()


def upsert_image(session, name: str) -> Image:
    image_id = TEST_IMAGE_IDS[name]
    image = session.get(Image, image_id)
    if image is None:
        image = Image(image_id=image_id)
    image.path = image_path(image_id)
    image.data = load_seed_image(name)
    image.content_type = "image/jpeg"
    session.add(image)
    return image


def delete_by_ids(session, model, id_column, ids):
    for item in session.scalars(select(model).where(id_column.in_(ids))).all():
        session.delete(item)


def remove_ombudsman(session, question_ids, message_ids):
    delete_by_ids(session, OmbudsmanMessage, OmbudsmanMessage.ombudsman_message_id, message_ids)
    for message in session.scalars(
        select(OmbudsmanMessage).where(OmbudsmanMessage.ombudsman_question_id.in_(question_ids))
    ).all():
        session.delete(message)
    delete_by_ids(session, OmbudsmanQuestion, OmbudsmanQuestion.ombudsman_question_id, question_ids)
    session.flush()


def remove_posts(session, post_ids):
    posts = list(session.scalars(select(Post).where(Post.post_id.in_(post_ids))).all())
    found_ids = [post.post_id for post in posts]
    if found_ids:
        session.execute(PostTag.__table__.delete().where(PostTag.post_id.in_(found_ids)))
        for post in posts:
            session.delete(post)  # PostImage sai junto (cascade)
    session.flush()


def remove_unused_tags(session, tag_ids):
    for tag in session.scalars(select(Tag).where(Tag.tag_id.in_(tag_ids))).all():
        if not tag.posts:
            session.delete(tag)
    session.flush()


def create_seed_data(session):
    # Limpa o seed antigo (3 posts de teste, tags e a pergunta "Teste")
    remove_ombudsman(session, [LEGACY_QUESTION_ID], [LEGACY_MESSAGE_ID])
    remove_posts(session, LEGACY_POST_IDS)
    remove_unused_tags(session, LEGACY_TAG_IDS)

    # Create user estudante
    test_student = session.get(User, TEST_STUDENT_ID)
    if test_student is None:
        test_student = User(user_id=TEST_STUDENT_ID)
    test_student.name = "Daniel Aguiar"
    test_student.email = "daniel.aguiar@escolar.ifrn.edu.br"
    test_student.course = "Informática"
    test_student.campus = "Parnamirim"
    test_student.role = Role.STUDENT

    # Create user admin
    test_admin = session.get(User, TEST_ADMIN_ID)
    if test_admin is None:
        test_admin = User(user_id=TEST_ADMIN_ID)
    test_admin.name = "Alisson Medeiros"
    test_admin.email = "alisson.medeiros@ifrn.edu.br"
    test_admin.course = None
    test_admin.campus = "Parnamirim"
    test_admin.role = Role.ADMIN

    session.add_all([test_student, test_admin])
    session.flush()

    # Create tags
    tags: dict[str, Tag] = {}
    for tag_name, tag_id in TEST_TAG_IDS.items():
        tag = session.get(Tag, tag_id)
        if tag is None:
            tag = session.scalar(select(Tag).where(Tag.name == tag_name))
        if tag is None:
            tag = Tag(tag_id=tag_id, name=tag_name)
        else:
            tag.name = tag_name
        session.add(tag)
        tags[tag_name] = tag
    session.flush()

    # Create images (guardadas no banco, como no upload do painel)
    thumbnail_image = upsert_image(session, "capa-monitoria")
    content_image = upsert_image(session, "imagem-feira-projetos")
    session.flush()

    post_specs = [
        {
            # Post COM thumbnail e SEM imagem no conteúdo
            "slug": "inscricoes-abertas-monitoria-2027-1",
            "title": "Inscrições abertas para o processo seletivo de monitoria 2027.1",
            "subtitle": "Estudantes dos cursos técnicos integrados podem se candidatar às vagas de monitoria até o dia 18 de dezembro.",
            "content": """<p>Estão abertas, no campus Parnamirim, as inscrições para o processo seletivo de monitores do semestre 2027.1. A monitoria é uma atividade de apoio ao ensino em que estudantes com bom desempenho auxiliam colegas nas disciplinas, sob orientação de um professor responsável.</p>
<h2>Quem pode participar</h2>
<p>Podem se candidatar estudantes regularmente matriculados que tenham sido aprovados na disciplina pretendida e que não possuam pendências acadêmicas. Cada candidato pode se inscrever em até duas disciplinas.</p>
<h2>Como se inscrever</h2>
<ul>
<li>Preencher o formulário de inscrição disponibilizado pela coordenação do curso;</li>
<li>Anexar o histórico escolar atualizado;</li>
<li>Entregar a declaração de disponibilidade de horários.</li>
</ul>
<h2>Etapas do processo</h2>
<p>A seleção será feita em duas etapas: análise do histórico escolar e entrevista com o professor da disciplina. O resultado preliminar será divulgado nos canais oficiais do campus, e haverá prazo para recurso.</p>
<p><strong>Importante:</strong> a monitoria é uma excelente oportunidade para aprofundar o conhecimento, desenvolver a comunicação e contar horas em atividades complementares. Em caso de dúvidas, procure a coordenação do seu curso.</p>""",
            "published_at": datetime(2026, 12, 2, 12, 0, tzinfo=timezone.utc),
            "tag_names": ["Editais", "Monitoria", "Ensino"],
            "thumbnail": ("capa-monitoria", "Ilustração abstrata em tons de verde com uma rede de pontos conectados"),
            "content_image": None,
        },
        {
            # Post SEM thumbnail e COM imagem no conteúdo
            "slug": "feira-de-projetos-integradores-informatica",
            "title": "Feira de Projetos Integradores reúne turmas de Informática no campus",
            "subtitle": "Estudantes apresentaram aplicativos, sites e protótipos desenvolvidos ao longo do ano letivo.",
            "content": f"""<p>O campus Parnamirim realizou a Feira de Projetos Integradores do curso de Informática, evento em que as turmas apresentam à comunidade escolar os trabalhos desenvolvidos durante o ano. Professores, colegas e visitantes puderam conhecer de perto as soluções criadas pelos estudantes.</p>
<p><img src="{image_path(TEST_IMAGE_IDS['imagem-feira-projetos'])}" alt="Ilustração de telas de projetos e gráficos exibidos durante a feira"></p>
<h2>Projetos apresentados</h2>
<p>Entre os trabalhos expostos, estiveram sistemas web para gestão de atividades escolares, aplicativos de apoio ao estudo e protótipos voltados a problemas reais da comunidade. Cada equipe apresentou o problema investigado, a solução desenvolvida e os resultados obtidos nos testes.</p>
<h2>Aprendizados</h2>
<p>Para os estudantes, o evento é uma oportunidade de treinar a comunicação, receber críticas construtivas e perceber o impacto prático do que aprendem em sala de aula. Para os professores, é um momento de avaliar a integração entre as disciplinas do curso.</p>
<p>A coordenação informou que os melhores projetos poderão ser inscritos em eventos de ciência e tecnologia no próximo ano.</p>""",
            "published_at": datetime(2026, 11, 26, 15, 30, tzinfo=timezone.utc),
            "tag_names": ["Eventos", "Pesquisa e Extensão", "Informática"],
            "thumbnail": None,
            "content_image": ("imagem-feira-projetos", "Ilustração de telas de projetos e gráficos exibidos durante a feira"),
        },
    ]

    for spec in post_specs:
        post = session.get(Post, TEST_POST_IDS[spec["slug"]])
        if post is None:
            post = session.scalar(select(Post).where(Post.slug == spec["slug"]))
        if post is None:
            post = Post(post_id=TEST_POST_IDS[spec["slug"]], slug=spec["slug"])
        else:
            post.slug = spec["slug"]

        post.title = spec["title"]
        post.subtitle = spec["subtitle"]
        post.content = spec["content"]
        post.is_fixed = False
        post.status = Status.PUBLICADO
        post.published_at = spec["published_at"]
        post.published_by = TEST_ADMIN_ID
        post.updated_at = None
        post.updated_by = None
        post.deleted_at = None
        post.deleted_by = None
        post.tags = [tags[tag_name] for tag_name in spec["tag_names"]]

        session.add(post)

        # recria os vínculos de imagem (thumbnail OU imagem no conteúdo)
        post.post_images.clear()
        session.flush()
        if spec["thumbnail"]:
            name, alt = spec["thumbnail"]
            post.post_images.append(
                PostImage(image=thumbnail_image, usage_type=UsageType.THUMBNAIL, alt=alt)
            )
        if spec["content_image"]:
            name, alt = spec["content_image"]
            post.post_images.append(
                PostImage(image=content_image, usage_type=UsageType.CONTENT, position=1, alt=alt)
            )

    # Create ombudsman question (aberta pelo estudante) e resposta do admin, já FECHADA
    question = session.get(OmbudsmanQuestion, TEST_QUESTION_ID)
    if question is None:
        question = OmbudsmanQuestion(
            ombudsman_question_id=TEST_QUESTION_ID,
            user_id=TEST_STUDENT_ID,
        )

    question.user_id = TEST_STUDENT_ID
    question.title = "Solicitação de ampliação do horário de funcionamento da biblioteca"
    question.content = (
        "Sou estudante do curso de Informática e, por estudar em turno integral, "
        "tenho dificuldade de utilizar a biblioteca durante o dia. Gostaria de "
        "solicitar que o horário de funcionamento seja ampliado, ao menos nos "
        "períodos que antecedem as semanas de avaliação, para permitir o acesso "
        "ao acervo e aos espaços de estudo no fim da tarde. Há outros colegas "
        "com a mesma necessidade."
    )
    question.type = OmbudsmanType.SUGESTAO
    question.status = OmbudsmanStatus.FECHADO
    question.created_at = datetime(2026, 11, 24, 13, 20, tzinfo=timezone.utc)
    question.updated_at = datetime(2026, 11, 27, 17, 45, tzinfo=timezone.utc)
    question.deleted_at = None
    session.add(question)
    session.flush()

    message = session.get(OmbudsmanMessage, TEST_MESSAGE_ID)
    if message is None:
        message = OmbudsmanMessage(
            ombudsman_message_id=TEST_MESSAGE_ID,
            ombudsman_question_id=question.ombudsman_question_id,
            user_id=TEST_ADMIN_ID,
        )

    message.ombudsman_question_id = question.ombudsman_question_id
    message.user_id = TEST_ADMIN_ID
    message.content = (
        "Olá, Daniel! Agradecemos o contato e a sugestão. Sua solicitação foi "
        "encaminhada à coordenação da biblioteca e à direção de ensino do campus.\n\n"
        "Informamos que será realizado um funcionamento estendido, até as 18h, nas "
        "duas semanas que antecedem o período de avaliações, a partir do próximo "
        "semestre. O calendário será divulgado no portal e nos murais do campus. "
        "A ampliação permanente dependerá da disponibilidade de servidores e será "
        "reavaliada após esse período experimental.\n\n"
        "Consideramos a demanda atendida e estamos encerrando esta solicitação. "
        "Caso surjam novas dúvidas, basta abrir uma nova mensagem. Atenciosamente, "
        "Alisson Medeiros."
    )
    message.created_at = datetime(2026, 11, 27, 17, 45, tzinfo=timezone.utc)
    message.deleted_at = None
    session.add(message)

    session.commit()


def remove_seed_data(session):
    # Remove ouvidoria (atual e de versões antigas do seed)
    remove_ombudsman(
        session,
        [TEST_QUESTION_ID, LEGACY_QUESTION_ID],
        [TEST_MESSAGE_ID, LEGACY_MESSAGE_ID],
    )

    # Remove posts de teste (os vínculos de tag e de imagem saem junto)
    remove_posts(session, list(TEST_POST_IDS.values()) + LEGACY_POST_IDS)

    # Remove as imagens do seed
    delete_by_ids(session, Image, Image.image_id, list(TEST_IMAGE_IDS.values()))
    session.flush()

    # Remove only tags that do not remain attached to another post
    remove_unused_tags(session, list(TEST_TAG_IDS.values()) + LEGACY_TAG_IDS)

    for user_id in (TEST_STUDENT_ID, TEST_ADMIN_ID):
        user = session.get(User, user_id)
        if user is not None:
            session.delete(user)

    session.commit()

if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser()
    parser.add_argument(
        "action",
        choices=["create", "remove"],
        help="Ação a executar nos dados de teste",
    )
    args = parser.parse_args()

    create_db()
    session = SessionLocal()
    try:
        if args.action == "create":
            create_seed_data(session)
            print("Dados de teste cadastrados!")
        elif args.action == "remove":
            remove_seed_data(session)
            print("Dados de teste removidos!")
    finally:
        session.close()