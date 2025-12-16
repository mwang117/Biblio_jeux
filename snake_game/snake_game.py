import pygame
import random
import sys
from enum import Enum
from pathlib import Path

# Initialisation de Pygame
pygame.init()

# Constantes
WINDOW_WIDTH = 800
WINDOW_HEIGHT = 600
GRID_SIZE = 20
GRID_WIDTH = WINDOW_WIDTH // GRID_SIZE
GRID_HEIGHT = WINDOW_HEIGHT // GRID_SIZE

# Couleurs
BLACK = (0, 0, 0)
WHITE = (255, 255, 255)
GREEN = (0, 255, 0)
DARK_GREEN = (0, 180, 0)
RED = (255, 0, 0)
GRAY = (50, 50, 50)
LIGHT_GRAY = (100, 100, 100)
BLUE = (0, 150, 255)
YELLOW = (255, 255, 0)

# États du jeu
class GameState(Enum):
    MENU = 1
    PLAYING = 2
    GAME_OVER = 3

# Niveaux de difficulté
class Difficulty(Enum):
    EASY = ("Facile", 8, 10)
    NORMAL = ("Normal", 12, 15)
    HARD = ("Difficile", 16, 20)
    
    def __init__(self, name, speed, bonus):
        self.display_name = name
        self.speed = speed
        self.score_bonus = bonus


class Snake:
    """Classe représentant le serpent"""
    
    def __init__(self):
        self.reset()
    
    def reset(self):
        """Réinitialise le serpent à sa position de départ"""
        start_x = GRID_WIDTH // 2
        start_y = GRID_HEIGHT // 2
        self.body = [(start_x, start_y), (start_x - 1, start_y), (start_x - 2, start_y)]
        self.direction = (1, 0)  # Droite
        self.next_direction = (1, 0)
        self.growing = False
    
    def change_direction(self, new_direction):
        """Change la direction du serpent (empêche les demi-tours)"""
        # Empêcher le serpent de faire demi-tour
        if (new_direction[0] * -1, new_direction[1] * -1) != self.direction:
            self.next_direction = new_direction
    
    def move(self):
        """Déplace le serpent d'une case"""
        self.direction = self.next_direction
        head_x, head_y = self.body[0]
        new_head = (head_x + self.direction[0], head_y + self.direction[1])
        
        self.body.insert(0, new_head)
        
        if not self.growing:
            self.body.pop()
        else:
            self.growing = False
    
    def grow(self):
        """Fait grandir le serpent"""
        self.growing = True
    
    def check_collision(self):
        """Vérifie si le serpent entre en collision avec lui-même ou les murs"""
        head = self.body[0]
        
        # Collision avec les murs
        if (head[0] < 0 or head[0] >= GRID_WIDTH or 
            head[1] < 0 or head[1] >= GRID_HEIGHT):
            return True
        
        # Collision avec soi-même
        if head in self.body[1:]:
            return True
        
        return False
    
    def draw(self, screen):
        """Dessine le serpent"""
        for i, segment in enumerate(self.body):
            x = segment[0] * GRID_SIZE
            y = segment[1] * GRID_SIZE
            
            # Tête du serpent plus claire
            if i == 0:
                pygame.draw.rect(screen, GREEN, (x, y, GRID_SIZE, GRID_SIZE))
                pygame.draw.rect(screen, WHITE, (x, y, GRID_SIZE, GRID_SIZE), 2)
            else:
                pygame.draw.rect(screen, DARK_GREEN, (x, y, GRID_SIZE, GRID_SIZE))
                pygame.draw.rect(screen, GREEN, (x, y, GRID_SIZE, GRID_SIZE), 1)


class Food:
    """Classe représentant la nourriture"""
    
    def __init__(self):
        self.position = self.generate_position()
    
    def generate_position(self, snake_body=None):
        """Génère une nouvelle position pour la nourriture"""
        while True:
            x = random.randint(0, GRID_WIDTH - 1)
            y = random.randint(0, GRID_HEIGHT - 1)
            position = (x, y)
            
            # S'assurer que la nourriture n'apparaît pas sur le serpent
            if snake_body is None or position not in snake_body:
                return position
    
    def respawn(self, snake_body):
        """Fait réapparaître la nourriture"""
        self.position = self.generate_position(snake_body)
    
    def draw(self, screen):
        """Dessine la nourriture"""
        x = self.position[0] * GRID_SIZE
        y = self.position[1] * GRID_SIZE
        pygame.draw.rect(screen, RED, (x, y, GRID_SIZE, GRID_SIZE))
        pygame.draw.circle(screen, YELLOW, (x + GRID_SIZE // 2, y + GRID_SIZE // 2), GRID_SIZE // 3)


class Game:
    """Classe principale du jeu"""
    
    def __init__(self):
        self.screen = pygame.display.set_mode((WINDOW_WIDTH, WINDOW_HEIGHT))
        pygame.display.set_caption("🐍 Snake Game")
        self.clock = pygame.time.Clock()
        self.font_large = pygame.font.Font(None, 72)
        self.font_medium = pygame.font.Font(None, 48)
        self.font_small = pygame.font.Font(None, 36)
        
        self.state = GameState.MENU
        self.difficulty = Difficulty.NORMAL
        self.snake = Snake()
        self.food = Food()
        self.score = 0
        self.high_score = self.load_high_score()
        self.selected_difficulty = 1  # Index de la difficulté sélectionnée
    
    def load_high_score(self):
        """Charge le meilleur score depuis le fichier"""
        try:
            score_file = Path("high_score.txt")
            if score_file.exists():
                return int(score_file.read_text())
        except:
            pass
        return 0
    
    def save_high_score(self):
        """Sauvegarde le meilleur score"""
        try:
            Path("high_score.txt").write_text(str(self.high_score))
        except:
            pass
    
    def reset_game(self):
        """Réinitialise le jeu"""
        self.snake.reset()
        self.food.respawn(self.snake.body)
        self.score = 0
        self.state = GameState.PLAYING
    
    def handle_events(self):
        """Gère les événements"""
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                return False
            
            if event.type == pygame.KEYDOWN:
                if self.state == GameState.MENU:
                    self.handle_menu_input(event.key)
                elif self.state == GameState.PLAYING:
                    self.handle_game_input(event.key)
                elif self.state == GameState.GAME_OVER:
                    self.handle_game_over_input(event.key)
        
        return True
    
    def handle_menu_input(self, key):
        """Gère les entrées du menu"""
        if key == pygame.K_UP:
            self.selected_difficulty = (self.selected_difficulty - 1) % 3
        elif key == pygame.K_DOWN:
            self.selected_difficulty = (self.selected_difficulty + 1) % 3
        elif key == pygame.K_SPACE or key == pygame.K_RETURN:
            difficulties = [Difficulty.EASY, Difficulty.NORMAL, Difficulty.HARD]
            self.difficulty = difficulties[self.selected_difficulty]
            self.reset_game()
        elif key == pygame.K_ESCAPE:
            pygame.quit()
            sys.exit()
    
    def handle_game_input(self, key):
        """Gère les entrées pendant le jeu"""
        if key == pygame.K_UP:
            self.snake.change_direction((0, -1))
        elif key == pygame.K_DOWN:
            self.snake.change_direction((0, 1))
        elif key == pygame.K_LEFT:
            self.snake.change_direction((-1, 0))
        elif key == pygame.K_RIGHT:
            self.snake.change_direction((1, 0))
        elif key == pygame.K_ESCAPE:
            self.state = GameState.MENU
    
    def handle_game_over_input(self, key):
        """Gère les entrées de l'écran game over"""
        if key == pygame.K_SPACE or key == pygame.K_RETURN:
            self.reset_game()
        elif key == pygame.K_ESCAPE:
            self.state = GameState.MENU
    
    def update(self):
        """Met à jour l'état du jeu"""
        if self.state != GameState.PLAYING:
            return
        
        self.snake.move()
        
        # Vérifier collision avec la nourriture
        if self.snake.body[0] == self.food.position:
            self.snake.grow()
            self.food.respawn(self.snake.body)
            self.score += 10 + self.difficulty.score_bonus
            
            # Mettre à jour le meilleur score
            if self.score > self.high_score:
                self.high_score = self.score
                self.save_high_score()
        
        # Vérifier les collisions
        if self.snake.check_collision():
            self.state = GameState.GAME_OVER
    
    def draw(self):
        """Dessine tous les éléments"""
        self.screen.fill(BLACK)
        
        if self.state == GameState.MENU:
            self.draw_menu()
        elif self.state == GameState.PLAYING:
            self.draw_game()
        elif self.state == GameState.GAME_OVER:
            self.draw_game_over()
        
        pygame.display.flip()
    
    def draw_menu(self):
        """Dessine le menu"""
        # Titre
        title = self.font_large.render("🐍 SNAKE GAME", True, GREEN)
        title_rect = title.get_rect(center=(WINDOW_WIDTH // 2, 100))
        self.screen.blit(title, title_rect)
        
        # Instructions
        instruction = self.font_small.render("Sélectionnez la difficulté:", True, WHITE)
        instruction_rect = instruction.get_rect(center=(WINDOW_WIDTH // 2, 200))
        self.screen.blit(instruction, instruction_rect)
        
        # Options de difficulté
        difficulties = [Difficulty.EASY, Difficulty.NORMAL, Difficulty.HARD]
        for i, diff in enumerate(difficulties):
            color = YELLOW if i == self.selected_difficulty else WHITE
            text = self.font_medium.render(diff.display_name, True, color)
            text_rect = text.get_rect(center=(WINDOW_WIDTH // 2, 280 + i * 60))
            self.screen.blit(text, text_rect)
            
            if i == self.selected_difficulty:
                pygame.draw.rect(self.screen, YELLOW, text_rect.inflate(20, 10), 3)
        
        # Meilleur score
        high_score_text = self.font_small.render(f"Meilleur Score: {self.high_score}", True, BLUE)
        high_score_rect = high_score_text.get_rect(center=(WINDOW_WIDTH // 2, 480))
        self.screen.blit(high_score_text, high_score_rect)
        
        # Contrôles
        controls = self.font_small.render("↑↓ Naviguer | ESPACE Jouer | ESC Quitter", True, LIGHT_GRAY)
        controls_rect = controls.get_rect(center=(WINDOW_WIDTH // 2, 550))
        self.screen.blit(controls, controls_rect)
    
    def draw_game(self):
        """Dessine le jeu en cours"""
        # Grille de fond
        for x in range(0, WINDOW_WIDTH, GRID_SIZE):
            pygame.draw.line(self.screen, GRAY, (x, 0), (x, WINDOW_HEIGHT))
        for y in range(0, WINDOW_HEIGHT, GRID_SIZE):
            pygame.draw.line(self.screen, GRAY, (0, y), (WINDOW_WIDTH, y))
        
        # Dessiner la nourriture et le serpent
        self.food.draw(self.screen)
        self.snake.draw(self.screen)
        
        # Afficher le score
        score_text = self.font_small.render(f"Score: {self.score}", True, WHITE)
        self.screen.blit(score_text, (10, 10))
        
        # Afficher la difficulté
        diff_text = self.font_small.render(f"Difficulté: {self.difficulty.display_name}", True, WHITE)
        self.screen.blit(diff_text, (10, 50))
        
        # Afficher le meilleur score
        high_score_text = self.font_small.render(f"Meilleur: {self.high_score}", True, BLUE)
        high_score_rect = high_score_text.get_rect(topright=(WINDOW_WIDTH - 10, 10))
        self.screen.blit(high_score_text, high_score_rect)
    
    def draw_game_over(self):
        """Dessine l'écran de game over"""
        # Fond semi-transparent
        overlay = pygame.Surface((WINDOW_WIDTH, WINDOW_HEIGHT))
        overlay.set_alpha(200)
        overlay.fill(BLACK)
        self.screen.blit(overlay, (0, 0))
        
        # Titre Game Over
        game_over_text = self.font_large.render("GAME OVER", True, RED)
        game_over_rect = game_over_text.get_rect(center=(WINDOW_WIDTH // 2, 150))
        self.screen.blit(game_over_text, game_over_rect)
        
        # Score final
        score_text = self.font_medium.render(f"Score: {self.score}", True, WHITE)
        score_rect = score_text.get_rect(center=(WINDOW_WIDTH // 2, 250))
        self.screen.blit(score_text, score_rect)
        
        # Meilleur score
        if self.score == self.high_score and self.score > 0:
            new_record = self.font_medium.render("🏆 NOUVEAU RECORD! 🏆", True, YELLOW)
            new_record_rect = new_record.get_rect(center=(WINDOW_WIDTH // 2, 320))
            self.screen.blit(new_record, new_record_rect)
        else:
            high_score_text = self.font_medium.render(f"Meilleur: {self.high_score}", True, BLUE)
            high_score_rect = high_score_text.get_rect(center=(WINDOW_WIDTH // 2, 320))
            self.screen.blit(high_score_text, high_score_rect)
        
        # Instructions
        restart_text = self.font_small.render("ESPACE - Rejouer", True, GREEN)
        restart_rect = restart_text.get_rect(center=(WINDOW_WIDTH // 2, 420))
        self.screen.blit(restart_text, restart_rect)
        
        menu_text = self.font_small.render("ESC - Menu", True, WHITE)
        menu_rect = menu_text.get_rect(center=(WINDOW_WIDTH // 2, 470))
        self.screen.blit(menu_text, menu_rect)
    
    def run(self):
        """Boucle principale du jeu"""
        running = True
        
        while running:
            running = self.handle_events()
            self.update()
            self.draw()
            self.clock.tick(self.difficulty.speed if self.state == GameState.PLAYING else 30)
        
        pygame.quit()
        sys.exit()


if __name__ == "__main__":
    game = Game()
    game.run()
