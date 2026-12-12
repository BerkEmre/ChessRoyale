Pod::Spec.new do |s|
  s.name           = 'ExpoGameCenter'
  s.version        = '1.0.0'
  s.summary        = 'Local Expo module for Apple Game Center & GKSavedGame'
  s.description    = 'Provides Game Center authentication, leaderboards, and cloud save support via GameKit.'
  s.author         = 'ChessRoyale'
  s.homepage       = 'https://github.com/nichure/chessroyale'
  s.platforms      = { :ios => '15.1' }
  s.source         = { :git => '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'
  s.frameworks = 'GameKit', 'UIKit'

  s.source_files = '**/*.{h,m,mm,swift}'
end
