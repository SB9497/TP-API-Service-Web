import CommentModel from '../models/comment.mjs';

/**
 * @swagger
 * tags:
 *   name: Comments
 *   description: Gestion des commentaires
 */
const Comments = class Comments {
  constructor(app, connect) {
    this.app = app;
    this.CommentModel = connect.model('Comment', CommentModel);
    this.run();
  }

  /**
   * @swagger
   * /photo/{id}/comment:
   *   post:
   *     summary: Ajouter un commentaire
   *     description: Ajoute un commentaire sur une photo.
   *     tags: [Comments]
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         schema:
   *           type: string
   *           example: 67205f81c1f7baaf41d3d1b3
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - author
   *               - content
   *             properties:
   *               author:
   *                 type: string
   *                 example: 67205f9bc1f7baaf41d3d1b8
   *               content:
   *                 type: string
   *                 example: "Superbe photo !"
   *     responses:
   *       201:
   *         description: Commentaire ajouté
   *       400:
   *         description: Erreur de validation
   *       500:
   *         description: Erreur serveur
   */
  addComment() {
    this.app.post('/photo/:id/comment', async (req, res) => {
      try {
        const { author, content } = req.body;

        const comment = new this.CommentModel({
          photo: req.params.id,
          author,
          content
        });

        const saved = await comment.save();
        res.status(201).json(saved);
      } catch (err) {
        if (err.name === 'ValidationError') {
          const errors = Object.values(err.errors).map(e => e.message);
          return res.status(400).json({
            code: 400,
            message: 'Erreur de validation',
            errors
          });
        }

        console.error(`[ERROR] addComment -> ${err}`);
        res.status(500).json({ code: 500, message: 'Erreur serveur' });
      }
    });
  }

  run() {
    this.addComment();
  }
};

export default Comments;
