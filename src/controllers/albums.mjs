import AlbumModel from '../models/album.mjs';
import PhotoModel from '../models/photo.mjs';

/**
 * @swagger
 * tags:
 *   name: Albums
 *   description: Gestion des albums photo
 */
const Albums = class Albums {
  constructor(app, connect) {
    this.app = app;
    this.AlbumModel = connect.model('Album', AlbumModel);
    this.PhotoModel = connect.model('Photo', PhotoModel);
    this.run();
  }

  /**
   * @swagger
   * /album:
   *   post:
   *     summary: Créer un album
   *     description: Crée un nouvel album lié à un événement et un utilisateur.
   *     tags: [Albums]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - event
   *               - title
   *               - createdBy
   *             properties:
   *               event:
   *                 type: string
   *                 example: 67205f81c1f7baaf41d3d1b3
   *               title:
   *                 type: string
   *                 example: "Souvenirs Conférence 2025"
   *               description:
   *                 type: string
   *                 example: "Album regroupant les meilleures photos."
   *               createdBy:
   *                 type: string
   *                 example: 67205f9bc1f7baaf41d3d1b8
   *     responses:
   *       201:
   *         description: Album créé
   *       400:
   *         description: Données invalides
   *       500:
   *         description: Erreur serveur
   */
  createAlbum() {
    this.app.post('/album', async (req, res) => {
      try {
        const album = new this.AlbumModel(req.body);
        const saved = await album.save();
        res.status(201).json(saved);
      } catch (err) {
        if (err.name === 'ValidationError') {
          const errors = Object.values(err.errors).map(e => e.message);
          return res.status(400).json({ code: 400, message: 'Erreur de validation', errors });
        }
        res.status(500).json({ code: 500, message: 'Erreur interne du serveur' });
      }
    });
  }

  /**
   * @swagger
   * /album:
   *   get:
   *     summary: Lister les albums
   *     description: Retourne tous les albums avec leurs événements et créateurs.
   *     tags: [Albums]
   *     responses:
   *       200:
   *         description: Albums récupérés
   *       500:
   *         description: Erreur serveur
   */
  getAllAlbums() {
    this.app.get('/album', async (req, res) => {
      try {
        const albums = await this.AlbumModel.find()
          .populate('event', 'name')
          .populate('createdBy', 'firstname lastname');
        res.status(200).json(albums);
      } catch {
        res.status(500).json({ code: 500, message: 'Erreur interne du serveur' });
      }
    });
  }

  /**
   * @swagger
   * /album/{id}/photos:
   *   get:
   *     summary: Photos d’un album
   *     description: Affiche les photos d’un album spécifique.
   *     tags: [Albums]
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         schema:
   *           type: string
   *           example: 67205f81c1f7baaf41d3d1b3
   *     responses:
   *       200:
   *         description: Photos récupérées
   *       404:
   *         description: Album non trouvé
   *       500:
   *         description: Erreur serveur
   */
  getPhotosByAlbum() {
    this.app.get('/album/:id/photos', async (req, res) => {
      try {
        const photos = await this.PhotoModel.find({ album: req.params.id })
          .populate('uploadedBy', 'firstname lastname');
        res.status(200).json(photos);
      } catch {
        res.status(500).json({ code: 500, message: 'Erreur interne du serveur' });
      }
    });
  }

  run() {
    this.createAlbum();
    this.getAllAlbums();
    this.getPhotosByAlbum();
  }
};

export default Albums;
