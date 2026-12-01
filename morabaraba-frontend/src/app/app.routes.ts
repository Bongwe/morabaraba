import { Routes } from '@angular/router';
import { LobbyComponent } from './lobby/lobby.component';
import { GameComponent } from './game/game.component';
import { CheckersComponent } from './checkers/checkers.component';
import { MoodBoardComponent } from './mood-board/mood-board.component';
import { NdebeleArtComponent } from './ndebele-art/ndebele-art.component';

export const routes: Routes = [
  { path: '', component: LobbyComponent },
  { path: 'morabaraba', component: GameComponent },
  { path: 'morabaraba/:gameId', component: GameComponent },
  { path: 'checkers', component: CheckersComponent },
  { path: 'mood-board', component: MoodBoardComponent },
  { path: 'ndebele-art', component: NdebeleArtComponent }
];
