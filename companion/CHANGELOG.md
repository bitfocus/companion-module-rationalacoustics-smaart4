# Changelog

All notable changes to this module are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this module uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.0]

Requires Companion 5.1 or later. Existing buttons keep working.

### Added

- The generator level and other options can use variables and expressions.

### Changed

- Moved to the current Companion module API.
- The password is stored as a secret.
- New connections start with port 26000.

### Fixed

- A command that is pressed while Smaart is not connected is reported in the log.
- After a wrong password, the connection keeps trying, so it recovers once the password is corrected in Smaart.

## [1.0.0]

- First release.
