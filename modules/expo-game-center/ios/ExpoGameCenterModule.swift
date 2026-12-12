import ExpoModulesCore
import GameKit
import UIKit

public class ExpoGameCenterModule: Module {
  public func definition() -> ModuleDefinition {
    Name("ExpoGameCenter")

    AsyncFunction("authenticate") { (promise: Promise) in
      DispatchQueue.main.async {
        let localPlayer = GKLocalPlayer.local
        if localPlayer.isAuthenticated {
          promise.resolve([
            "isAuthenticated": true,
            "playerId": localPlayer.gamePlayerID,
            "displayName": localPlayer.alias
          ])
          return
        }

        var didResolve = false
        localPlayer.authenticateHandler = { viewController, error in
          if let vc = viewController {
            if let presenter = Self.topViewController() {
              presenter.present(vc, animated: true)
              return
            }
          }

          guard !didResolve else { return }
          didResolve = true

          if let error = error {
            promise.reject("ERR_GAME_CENTER_AUTH", error.localizedDescription)
            return
          }

          if localPlayer.isAuthenticated {
            promise.resolve([
              "isAuthenticated": true,
              "playerId": localPlayer.gamePlayerID,
              "displayName": localPlayer.alias
            ])
          } else {
            promise.resolve([
              "isAuthenticated": false,
              "playerId": NSNull(),
              "displayName": NSNull()
            ])
          }
        }
      }
    }

    AsyncFunction("submitScore") { (score: Int, leaderboardId: String, promise: Promise) in
      let localPlayer = GKLocalPlayer.local
      guard localPlayer.isAuthenticated else {
        promise.reject("ERR_GAME_CENTER_NOT_AUTH", "Player is not authenticated with Game Center.")
        return
      }

      GKLeaderboard.submitScore(
        score,
        context: 0,
        player: localPlayer,
        leaderboardIDs: [leaderboardId]
      ) { error in
        if let error = error {
          promise.reject("ERR_GAME_CENTER_SUBMIT", error.localizedDescription)
        } else {
          promise.resolve(true)
        }
      }
    }

    AsyncFunction("loadLeaderboardEntries") { (leaderboardId: String, promise: Promise) in
      let localPlayer = GKLocalPlayer.local
      guard localPlayer.isAuthenticated else {
        promise.reject("ERR_GAME_CENTER_NOT_AUTH", "Player is not authenticated with Game Center.")
        return
      }

      GKLeaderboard.loadLeaderboards(IDs: [leaderboardId]) { leaderboards, error in
        if let error = error {
          promise.reject("ERR_GAME_CENTER_LOAD_LB", error.localizedDescription)
          return
        }

        guard let leaderboard = leaderboards?.first else {
          promise.resolve([])
          return
        }

        leaderboard.loadEntries(
          for: .global,
          timeScope: .allTime,
          range: NSRange(location: 1, length: 50)
        ) { _, entries, _, loadError in
          if let loadError = loadError {
            promise.reject("ERR_GAME_CENTER_LOAD_ENTRIES", loadError.localizedDescription)
            return
          }

          let mapped: [[String: Any]] = (entries ?? []).map { entry in
            [
              "playerId": entry.player.gamePlayerID,
              "displayName": entry.player.alias,
              "score": entry.score,
              "rank": entry.rank,
              "isLocalPlayer": entry.player.gamePlayerID == localPlayer.gamePlayerID
            ]
          }
          promise.resolve(mapped)
        }
      }
    }

    AsyncFunction("loadGameData") { (key: String, promise: Promise) in
      let localPlayer = GKLocalPlayer.local
      guard localPlayer.isAuthenticated else {
        promise.resolve(nil)
        return
      }

      localPlayer.fetchSavedGames { savedGames, error in
        if let error = error {
          promise.reject("ERR_GAME_CENTER_FETCH_SAVE", error.localizedDescription)
          return
        }

        guard let target = savedGames?.first(where: { $0.name == key }) else {
          promise.resolve(nil)
          return
        }

        target.loadData { data, loadError in
          if let loadError = loadError {
            promise.reject("ERR_GAME_CENTER_READ_SAVE", loadError.localizedDescription)
            return
          }
          if let data = data, let text = String(data: data, encoding: .utf8) {
            promise.resolve(text)
          } else {
            promise.resolve(nil)
          }
        }
      }
    }

    AsyncFunction("saveGameData") { (key: String, dataString: String, promise: Promise) in
      let localPlayer = GKLocalPlayer.local
      guard localPlayer.isAuthenticated else {
        promise.reject("ERR_GAME_CENTER_NOT_AUTH", "Player is not authenticated with Game Center.")
        return
      }

      guard let payload = dataString.data(using: .utf8) else {
        promise.reject("ERR_GAME_CENTER_ENCODE", "Failed to encode save payload.")
        return
      }

      localPlayer.saveGameData(payload, withName: key) { _, error in
        if let error = error {
          promise.reject("ERR_GAME_CENTER_SAVE", error.localizedDescription)
        } else {
          promise.resolve(true)
        }
      }
    }
  }

  private static func topViewController() -> UIViewController? {
    let scenes = UIApplication.shared.connectedScenes
      .compactMap { $0 as? UIWindowScene }
      .filter { $0.activationState == .foregroundActive }

    let keyWindow = scenes
      .flatMap { $0.windows }
      .first(where: { $0.isKeyWindow })

    var current = keyWindow?.rootViewController
    while let presented = current?.presentedViewController {
      current = presented
    }
    return current
  }
}
